import {
  buildCalendarLocaleTag,
  type CalendarNumerals,
  type CalendarSystem,
  getCalendarDateParts,
  getCalendarMath,
  getLocaleWeekendDays,
  getLocaleWeekStartDay,
  type LocaleInput,
  normalizeCalendarSystem
} from "./calendar-systems.js";
import { addDays, constructFrom, startOfDay, WallDate } from "./date-construction.js";
import {
  clampDateTime,
  type DateTimeConstraintOptions,
  type DateTimeGranularity,
  formatDateTimeDisplay,
  fromZonedWallDate,
  getDateTimeBounds,
  getMeridiem,
  type HourCycle,
  isDateDisabled,
  isDateTimeDisabled,
  isValidDate,
  type Meridiem,
  mergeDatePreserveTime,
  normalizeToGranularity,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue,
  toggleMeridiem,
  toZonedWallDate
} from "./date-time.js";

export interface DateTimeControllerOptions extends DateTimeConstraintOptions {
  /** Initial committed value. Use `setValue` afterwards. */
  value?: Date | null;
  locale?: LocaleInput;
  calendar?: CalendarSystem;
  numerals?: CalendarNumerals;
  hourCycle?: HourCycle;
  granularity?: DateTimeGranularity;
  minuteStep?: number;
  secondStep?: number;
  /** Blocks user actions; `setValue` still works. */
  disabled?: boolean;
  /** When `false`, edits stay in `draft` until `confirm()`. Defaults to `true`. */
  autoConfirm?: boolean;
  /** Called when a user action changes the committed value. */
  onChange?: (value: Date | null) => void;
}

export interface DateTimeControllerState {
  /** Committed instant. */
  readonly value: Date | null;
  /** Instant being edited; equals `value` when `autoConfirm` is on. */
  readonly draft: Date | null;
  /** First day of the visible calendar month, as a wall-clock date. */
  readonly month: Date;
}

export interface CalendarGridDay {
  date: Date;
  label: string;
  ariaLabel: string;
  inMonth: boolean;
  selected: boolean;
  today: boolean;
  weekend: boolean;
  disabled: boolean;
}

export interface CalendarGrid {
  caption: string;
  weekdays: string[];
  weeks: CalendarGridDay[][];
}

type Listener = (state: DateTimeControllerState) => void;

const copy = (date: Date | null) => (date ? constructFrom(date, date.getTime()) : null);
const sameTime = (left: Date | null, right: Date | null) => left?.getTime() === right?.getTime();
const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/**
 * Framework-agnostic picker state. Values are instants; calendar days and clock fields
 * are read and written as wall time in `options.timeZone` (local time when unset).
 */
export class DateTimeController {
  private options: DateTimeControllerOptions;
  private state: DateTimeControllerState;
  private readonly listeners = new Set<Listener>();

  constructor(options: DateTimeControllerOptions = {}) {
    this.options = {
      ...options,
      ...(options.calendar !== undefined
        ? { calendar: normalizeCalendarSystem(options.calendar) }
        : {})
    };
    const value = this.sanitize(options.value);
    this.state = { value, draft: copy(value), month: this.monthOf(value) };
  }

  getOptions(): Readonly<DateTimeControllerOptions> {
    return { ...this.options };
  }

  /** The snapshot is replaced, never mutated, so identity signals a change. */
  getState = (): DateTimeControllerState => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  setOptions(options: Partial<DateTimeControllerOptions>): void {
    const previous = this.options;
    const keys = Object.keys(options) as (keyof DateTimeControllerOptions)[];
    if (!keys.some((key) => !Object.is(previous[key], options[key]))) return;
    const nextOptions: DateTimeControllerOptions = { ...previous, ...options };
    if (options.calendar !== undefined) {
      nextOptions.calendar = normalizeCalendarSystem(options.calendar);
    }
    this.options = nextOptions;
    const viewChanged =
      previous.calendar !== this.options.calendar || previous.timeZone !== this.options.timeZone;
    this.publish({
      ...this.state,
      month: viewChanged ? this.monthOf(this.state.draft) : this.state.month
    });
  }

  /** Controlled update from the host; does not call `onChange`. */
  setValue(value: Date | null | undefined): void {
    const next = this.sanitize(value);
    if (sameTime(next, this.state.value) && sameTime(next, this.state.draft)) return;
    this.publish({
      value: next,
      draft: copy(next),
      month: next ? this.monthOf(next) : this.state.month
    });
  }

  /** `day` is a calendar day; only its year, month and date are used. */
  selectDate(day: Date): boolean {
    if (!isValidDate(day) || this.isDateDisabled(day)) return false;
    const preserveSeconds = this.options.granularity === "second";
    return this.apply(mergeDatePreserveTime(day, this.baseWall(), preserveSeconds));
  }

  setHour(displayHour: number, meridiem?: Meridiem): boolean {
    return this.apply(
      setHourInCycle(
        this.baseWall(),
        displayHour,
        this.options.hourCycle ?? 12,
        meridiem,
        this.options.granularity === "second"
      )
    );
  }

  setMinute(minute: number): boolean {
    const preserveSeconds = this.options.granularity === "second";
    return this.apply(setMinutesValue(this.baseWall(), minute, preserveSeconds));
  }

  setSecond(second: number): boolean {
    return this.apply(setSecondsValue(this.baseWall(), second));
  }

  toggleMeridiem(target?: Meridiem): boolean {
    const base = this.baseWall();
    return this.apply(
      toggleMeridiem(
        base,
        target ?? (getMeridiem(base) === "AM" ? "PM" : "AM"),
        this.options.granularity === "second"
      )
    );
  }

  /** Shows the calendar month containing the wall date `date`. */
  setMonth(date: Date): void {
    if (!isValidDate(date)) return;
    const month = getCalendarMath(this.options.calendar).startOfMonth(date);
    if (isValidDate(month)) this.publish({ ...this.state, month });
  }

  stepMonth(delta: number): void {
    if (!Number.isFinite(delta)) return;
    this.setMonth(getCalendarMath(this.options.calendar).addMonths(this.state.month, delta));
  }

  clear(): void {
    if (this.options.disabled) return;
    if (this.options.autoConfirm !== false) {
      const changed = !sameTime(null, this.state.value);
      this.publish({ ...this.state, draft: null, value: null });
      if (changed) this.options.onChange?.(null);
      return;
    }
    this.publish({ ...this.state, draft: null });
  }

  confirm(): void {
    if (this.options.disabled) return;
    const { draft, value } = this.state;
    if (sameTime(draft, value)) return;
    this.publish({ ...this.state, value: copy(draft) });
    this.options.onChange?.(copy(draft));
  }

  /** Discards unconfirmed edits. */
  reset(): void {
    const { value, month } = this.state;
    this.publish({ value, draft: copy(value), month: value ? this.monthOf(value) : month });
  }

  isDateDisabled(day: Date): boolean {
    const { disabled, disabledDate } = this.options;
    if (disabled) return true;
    const { minDate, maxDate } = getDateTimeBounds(this.options);
    return isDateDisabled(
      day,
      minDate && this.toWall(minDate),
      maxDate && this.toWall(maxDate),
      disabledDate && ((date) => disabledDate(startOfDay(date)))
    );
  }

  /** Whether the instant `candidate` violates any date or time constraint. */
  isTimeDisabled(candidate: Date): boolean {
    return this.options.disabled === true || isDateTimeDisabled(candidate, this.options);
  }

  formatValue(overrides: { showTimeZone?: boolean } = {}): string {
    return formatDateTimeDisplay(this.state.value, { ...this.options, ...overrides });
  }

  /** The draft (or current time) as wall-clock fields. */
  getWallTime(): Date {
    return this.baseWall();
  }

  getCalendarGrid(): CalendarGrid {
    const { month, draft } = this.state;
    const { calendar = "gregory", numerals, locale } = this.options;
    const math = getCalendarMath(calendar);
    const code = (typeof locale === "string" ? locale : locale?.code) ?? "en-US";
    const tag = buildCalendarLocaleTag(code, calendar, numerals);
    const zone = month instanceof WallDate ? { timeZone: "UTC" } : {};
    const formatter = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(tag, { ...options, ...zone });
    const dayFormat = formatter({ day: "numeric" });
    const labelFormat = formatter({ dateStyle: "full" });
    const weekdayFormat = formatter({ weekday: "short" });

    const weekStart = getLocaleWeekStartDay(locale);
    const weekend = new Set(getLocaleWeekendDays(locale));
    const lead = (month.getDay() - weekStart + 7) % 7;
    const length = getCalendarDateParts(math.endOfMonth(month), calendar).day;
    const first = addDays(month, -lead);
    const selected = draft ? dayKey(this.toWall(draft)) : "";
    const today = dayKey(this.toWall(this.now()));

    const weeks = Array.from({ length: Math.ceil((lead + length) / 7) }, (_, week) =>
      Array.from({ length: 7 }, (_, index): CalendarGridDay => {
        const date = addDays(first, week * 7 + index);
        return {
          date,
          label:
            dayFormat.formatToParts(date).find((part) => part.type === "day")?.value ??
            String(date.getDate()),
          ariaLabel: labelFormat.format(date),
          inMonth: math.isSameMonth(date, month),
          selected: dayKey(date) === selected,
          today: dayKey(date) === today,
          weekend: weekend.has(date.getDay()),
          disabled: this.isDateDisabled(date)
        };
      })
    );

    return {
      caption: formatter({
        year: "numeric",
        month: "long",
        ...(calendar === "japanese" ? { era: "long" as const } : {})
      }).format(month),
      weekdays: (weeks[0] ?? []).map((day) => weekdayFormat.format(day.date)),
      weeks
    };
  }

  private now(): Date {
    return isValidDate(this.options.now) ? this.options.now : new Date();
  }

  private toWall(date: Date): Date {
    const { timeZone } = this.options;
    return timeZone ? toZonedWallDate(date, timeZone) : constructFrom(date, date.getTime());
  }

  private fromWall(wall: Date, reference: Date): Date {
    const { timeZone } = this.options;
    return timeZone ? fromZonedWallDate(wall, timeZone, reference) : new Date(wall.getTime());
  }

  private baseWall(): Date {
    return this.toWall(this.state.draft ?? this.now());
  }

  private monthOf(value: Date | null): Date {
    return getCalendarMath(this.options.calendar).startOfMonth(this.toWall(value ?? this.now()));
  }

  private sanitize(value: Date | null | undefined): Date | null {
    return isValidDate(value) ? new Date(value.getTime()) : null;
  }

  /** Normalizes, clamps and validates a wall-clock candidate before it becomes the draft. */
  private apply(wall: Date): boolean {
    if (this.options.disabled) return false;
    const { granularity = "minute" } = this.options;
    const reference = this.state.draft ?? this.now();
    let next = this.fromWall(normalizeToGranularity(wall, granularity), reference);
    if (this.isTimeDisabled(next)) {
      // Snap onto a bound only when it stays on the requested calendar day.
      const { minDate, maxDate } = getDateTimeBounds(this.options);
      const clamped = clampDateTime(next, minDate, maxDate, granularity);
      if (dayKey(this.toWall(clamped)) !== dayKey(wall) || this.isTimeDisabled(clamped)) {
        return false;
      }
      next = clamped;
    }
    const math = getCalendarMath(this.options.calendar);
    const shown = this.toWall(next);
    const month = math.isSameMonth(shown, this.state.month)
      ? this.state.month
      : math.startOfMonth(shown);
    if (this.options.autoConfirm !== false) {
      const changed = !sameTime(next, this.state.value);
      this.publish({ ...this.state, draft: next, value: copy(next), month });
      if (changed) this.options.onChange?.(copy(next));
      return true;
    }
    this.publish({ ...this.state, draft: next, month });
    return true;
  }

  private publish(state: DateTimeControllerState): void {
    this.state = state;
    for (const listener of [...this.listeners]) listener(state);
  }
}
