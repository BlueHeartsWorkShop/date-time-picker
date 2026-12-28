import { addDays, constructFrom, isSameDay, type Locale } from "date-fns";
import { ko } from "date-fns/locale";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Calendar, type CalendarDayButton } from "@/components/ui/calendar";
import {
  type CalendarNumerals,
  type CalendarSystem,
  getLocaleDirection,
  type TextDirection
} from "@/lib/calendar-systems";
import { createLocalDate, createUtcDate, WallDate } from "@/lib/date-construction";
import {
  clampDateTime,
  type DateTimeGranularity,
  formatDateTimeDisplay,
  fromZonedWallDate,
  generateMinuteOptions,
  generateSecondOptions,
  getDateTimeBounds,
  type HourCycle,
  isDateDisabled,
  isDateTimeDisabled,
  isKoreanLocale,
  isValidDate,
  mergeDatePreserveTime,
  normalizeToGranularity,
  toZonedWallDate
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps,
  resolveDefaultLabels,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  dateTimePickerStyles as styles
} from "./date-time-picker.styles";
import type { DateTimePickerPreset } from "./date-time-picker.types";
import {
  TimePickerPanel,
  type TimePickerPanelLabels,
  type TimePickerStyle
} from "./time-picker-panel";

export interface DateTimePickerPanelLabels extends TimePickerPanelLabels {
  selected?: string;
  now?: string;
  cancel?: string;
  confirm?: string;
}

export interface DateTimePickerComponents {
  DayButton?: typeof CalendarDayButton;
  Header?: React.ComponentType<{
    value: Date;
    summary: string;
    label: string;
  }>;
  Footer?: React.ComponentType<{
    value: Date;
    onNow: () => void;
    onCancel: () => void;
    onConfirm: () => void;
  }>;
  TriggerIcon?: React.ComponentType<{ className?: string }>;
  ClearIcon?: React.ComponentType<{ className?: string }>;
}

export type { DateTimePickerPreset } from "./date-time-picker.types";

export function createDefaultDateTimePresets(
  locale?: Locale,
  timeZone?: string
): DateTimePickerPreset[] {
  const korean = isKoreanLocale(locale);
  const atNine = (now: Date, days: number) => {
    const base = timeZone ? toZonedWallDate(now, timeZone) : now;
    const date = addDays(base, days);
    date.setHours(9, 0, 0, 0);
    return timeZone ? fromZonedWallDate(date, timeZone, now) : date;
  };

  return [
    { label: korean ? "지금" : "Now", value: (now) => constructFrom(now, now.getTime()) },
    { label: korean ? "오늘 09:00" : "Today 09:00", value: (now) => atNine(now, 0) },
    { label: korean ? "내일 09:00" : "Tomorrow 09:00", value: (now) => atNine(now, 1) },
    { label: korean ? "다음 주 09:00" : "Next Week 09:00", value: (now) => atNine(now, 7) }
  ];
}

export interface DateTimePickerPanelProps extends DateTimePickerDesignProps {
  value: Date;
  onChange?: (next: Date) => void;
  onConfirm?: (confirmed: Date) => void;
  onCancel?: () => void;
  needConfirm?: boolean;
  disabled?: boolean;
  hourCycle?: HourCycle;
  minuteStep?: number;
  granularity?: DateTimeGranularity;
  showSeconds?: boolean;
  secondStep?: number;
  locale?: Locale;
  dir?: TextDirection;
  calendar?: CalendarSystem;
  numerals?: CalendarNumerals;
  showWeekNumber?: boolean;
  ISOWeek?: boolean;
  weekendDays?: readonly number[];
  displayFormat?: string;
  timeZone?: string;
  showTimeZone?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disablePast?: boolean;
  disableFuture?: boolean;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  numberOfMonths?: number;
  quickJump?: boolean;
  timePickerStyle?: TimePickerStyle;
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date) => boolean;
  presets?: DateTimePickerPreset[];
  presetLayout?: "row" | "sidebar";
  components?: DateTimePickerComponents;
  labels?: DateTimePickerPanelLabels;
  showFooter?: boolean;
  showActions?: boolean;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * Alternates `"0"` / `"1"` whenever the summary text changes, so CSS can replay
 * the update cue without remounting. `undefined` until the first change.
 */
export function useSummaryTick(summary: string): "0" | "1" | undefined {
  const previousRef = React.useRef(summary);
  const [tick, setTick] = React.useState<"0" | "1">();

  useIsomorphicLayoutEffect(() => {
    if (previousRef.current === summary) {
      return;
    }
    previousRef.current = summary;
    setTick((current) => (current === "0" ? "1" : "0"));
  }, [summary]);

  return tick;
}

export function DateTimePickerPanel({
  value,
  onChange,
  onConfirm,
  onCancel,
  needConfirm = true,
  disabled = false,
  hourCycle = 12,
  minuteStep = 1,
  granularity = "minute",
  showSeconds = false,
  secondStep = 1,
  locale = ko,
  dir,
  calendar,
  numerals,
  showWeekNumber,
  ISOWeek,
  weekendDays,
  displayFormat,
  timeZone,
  showTimeZone = false,
  minDate,
  maxDate,
  disablePast = false,
  disableFuture = false,
  weekStartsOn,
  numberOfMonths,
  quickJump,
  timePickerStyle,
  disabledDate,
  disabledTime,
  presets,
  presetLayout = "row",
  components,
  labels,
  showFooter = true,
  showActions = true,
  nowProvider = () => new Date(),
  theme,
  density,
  variant,
  headerVariant,
  dayShape,
  size,
  radius,
  orientation,
  motion,
  style,
  className,
  classNames
}: DateTimePickerPanelProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const designProps: DateTimePickerDesignProps = {
    theme,
    density,
    variant,
    headerVariant,
    dayShape,
    size,
    radius,
    orientation,
    motion
  };
  const designClasses = resolveDesignClasses(designProps);
  const designAttrs = resolveDesignDataAttrs(designProps);

  const resolvedGranularity: DateTimeGranularity = showSeconds ? "second" : granularity;
  const preserveSeconds = resolvedGranularity === "second";

  const toWall = React.useCallback(
    (date: Date) =>
      normalizeToGranularity(
        timeZone ? toZonedWallDate(date, timeZone) : date,
        resolvedGranularity
      ),
    [timeZone, resolvedGranularity]
  );

  const fromWall = (wall: Date, reference: Date) => {
    const normalized = normalizeToGranularity(wall, resolvedGranularity);
    return timeZone ? fromZonedWallDate(normalized, timeZone, reference) : normalized;
  };

  const now = nowProvider();
  const safeValue = isValidDate(value) ? value : now;
  const instantConstraints = {
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    disabledDate,
    disabledTime,
    granularity: resolvedGranularity,
    timeZone
  };
  const bounds = getDateTimeBounds({ ...instantConstraints, now });
  const wallMinDate = bounds.minDate && toWall(bounds.minDate);
  const wallMaxDate = bounds.maxDate && toWall(bounds.maxDate);
  const isDayDisabled = (day: Date) =>
    disabled || isDateDisabled(day, wallMinDate, wallMaxDate, disabledDate);

  const [localDraft, setDraft] = React.useState(safeValue);
  const [month, setMonth] = React.useState(() => toWall(safeValue));
  const draftInstant = needConfirm ? localDraft : safeValue;
  const draft = toWall(draftInstant);
  const isCandidateDisabled = (wall: Date, reference = draftInstant) =>
    disabled || isDateTimeDisabled(fromWall(wall, reference), { ...instantConstraints, now });

  const valueTimestamp = safeValue.getTime();

  React.useEffect(() => {
    const value = new Date(valueTimestamp);
    setDraft(value);
    setMonth(toWall(value));
  }, [valueTimestamp, toWall]);

  const updateDraft = (nextWall: Date, actionNow = nowProvider(), reference = draftInstant) => {
    const candidate = fromWall(nextWall, reference);
    if (disabled || isDateTimeDisabled(candidate, { ...instantConstraints, now: actionNow })) {
      return false;
    }
    if (needConfirm) {
      setDraft(candidate);
      setMonth(toWall(candidate));
    }
    onChange?.(candidate);
    return true;
  };

  const handleSelectDay = (day: Date | undefined) => {
    if (!day || isDayDisabled(day)) return;

    const merged = mergeDatePreserveTime(day, draft, preserveSeconds);
    const clamped = clampDateTime(merged, wallMinDate, wallMaxDate, resolvedGranularity);
    const actionNow = nowProvider();
    if (isSameDay(day, clamped) && updateDraft(clamped, actionNow)) return;

    const minutes = resolvedGranularity === "hour" ? [0] : generateMinuteOptions();
    const seconds = preserveSeconds ? generateSecondOptions() : [0];
    const startHour = wallMinDate && isSameDay(day, wallMinDate) ? wallMinDate.getHours() : 0;
    const endHour = wallMaxDate && isSameDay(day, wallMaxDate) ? wallMaxDate.getHours() : 23;
    if (resolvedGranularity !== "day") {
      for (let hour = startHour; hour <= endHour; hour += 1) {
        for (const minute of minutes) {
          for (const second of seconds) {
            const candidate = constructFrom(day, day.getTime());
            candidate.setHours(hour, minute, second, 0);
            if (!isCandidateDisabled(candidate) && updateDraft(candidate, actionNow)) return;
          }
        }
      }
    }

    if (needConfirm) {
      setDraft(fromWall(merged, draftInstant));
      setMonth(day);
    }
  };

  const nowWall = toWall(now);
  const handleNow = () => {
    const actionNow = nowProvider();
    updateDraft(toWall(actionNow), actionNow, actionNow);
  };

  const handleCancel = () => {
    setDraft(safeValue);
    setMonth(toWall(safeValue));
    onCancel?.();
  };

  const handleConfirm = () => {
    if (isCandidateDisabled(draft)) return;
    const candidate = fromWall(draft, draftInstant);
    if (!isDateTimeDisabled(candidate, { ...instantConstraints, now: nowProvider() })) {
      onConfirm?.(candidate);
    }
  };

  const summaryText = formatDateTimeDisplay(fromWall(draft, draftInstant), {
    locale,
    formatStr: displayFormat,
    hourCycle,
    granularity: resolvedGranularity,
    timeZone,
    showTimeZone,
    calendar,
    numerals
  });

  const summaryTick = useSummaryTick(summaryText);

  // DayPicker snaps these to month bounds in the active calendar.
  const monthBound = (year: number, month: number) =>
    draft instanceof WallDate
      ? new WallDate(createUtcDate(year, month, 1).getTime())
      : createLocalDate(year, month, 1);
  const startMonth = wallMinDate ?? monthBound(draft.getFullYear() - 50, 0);
  const endMonth = wallMaxDate ?? monthBound(draft.getFullYear() + 50, 11);

  const CustomHeader = components?.Header;
  const CustomFooter = components?.Footer;
  const headerLabel = labels?.selected ?? defaults.selected;

  const pickerBody = (
    <div className={orientation === "vertical" ? styles.panelBodyVertical : styles.panelBody}>
      <div
        data-slot="date-time-picker-calendar"
        className={cn(styles.calendarWrapper, classNames?.calendar)}
      >
        <Calendar
          mode="single"
          today={nowWall}
          locale={locale}
          dir={resolvedDir}
          calendar={calendar}
          numerals={numerals}
          showWeekNumber={showWeekNumber}
          ISOWeek={ISOWeek}
          weekendDays={weekendDays}
          weekStartsOn={weekStartsOn}
          numberOfMonths={numberOfMonths}
          quickJump={quickJump}
          captionLayout="dropdown"
          startMonth={startMonth}
          endMonth={endMonth}
          month={month}
          onMonthChange={setMonth}
          selected={draft}
          onSelect={handleSelectDay}
          disabled={isDayDisabled}
          components={components?.DayButton ? { DayButton: components.DayButton } : undefined}
        />
      </div>

      {resolvedGranularity !== "day" && (
        <TimePickerPanel
          value={draft}
          onChange={updateDraft}
          hourCycle={hourCycle}
          timePickerStyle={timePickerStyle}
          minuteStep={minuteStep}
          showSeconds={preserveSeconds}
          secondStep={secondStep}
          hideMinutes={resolvedGranularity === "hour"}
          locale={locale}
          dir={resolvedDir}
          labels={labels}
          minDate={timeZone ? undefined : wallMinDate}
          maxDate={timeZone ? undefined : wallMaxDate}
          disabled={disabled}
          disabledTime={isCandidateDisabled}
          className={classNames?.timePanel}
          classNames={classNames}
          motion={motion}
        />
      )}
    </div>
  );

  const presetButtons = presets && presets.length > 0 && (
    <div
      data-slot="date-time-picker-presets"
      data-preset-layout={presetLayout}
      className={cn(
        presetLayout === "sidebar"
          ? "flex shrink-0 flex-col items-stretch gap-1.5 border-b sm:border-e sm:border-b-0 bg-[var(--dtp-muted,var(--muted))]/20 px-2 py-3"
          : styles.presetsBar,
        classNames?.presets
      )}
    >
      {presets.map((preset, index) => {
        const resolved = typeof preset.value === "function" ? preset.value(now) : preset.value;
        const resolvedWall = toWall(resolved);
        return (
          <Button
            key={`${preset.label}-${index}`}
            type="button"
            variant="outline"
            size="sm"
            disabled={isCandidateDisabled(resolvedWall, resolved)}
            onClick={() => updateDraft(resolvedWall, nowProvider(), resolved)}
            className={cn(
              styles.presetButton,
              presetLayout === "sidebar" && "justify-start",
              classNames?.presetButton
            )}
          >
            {preset.label}
          </Button>
        );
      })}
    </div>
  );

  return (
    <div
      data-slot="date-time-picker-panel"
      dir={resolvedDir}
      {...designAttrs}
      style={style}
      className={cn(styles.panelRoot, designClasses, classNames?.panel, className)}
    >
      {headerVariant !== "none" &&
        (CustomHeader ? (
          <CustomHeader
            value={fromWall(draft, draftInstant)}
            summary={summaryText}
            label={headerLabel}
          />
        ) : (
          <div
            data-slot="date-time-picker-header"
            className={cn(styles.panelHeader, classNames?.header)}
          >
            <span className={cn(styles.panelHeaderLabel, classNames?.headerLabel)}>
              {headerLabel}
            </span>
            <span
              data-testid="datetime-summary"
              data-summary-tick={summaryTick}
              className={cn(styles.panelHeaderValue, classNames?.headerValue)}
            >
              {summaryText}
            </span>
          </div>
        ))}

      {presetLayout === "sidebar" && presetButtons ? (
        <div className="flex flex-col sm:flex-row items-stretch">
          {presetButtons}
          {pickerBody}
        </div>
      ) : (
        <>
          {pickerBody}
          {presetButtons}
        </>
      )}

      {showFooter &&
        (CustomFooter ? (
          <CustomFooter
            value={fromWall(draft, draftInstant)}
            onNow={handleNow}
            onCancel={handleCancel}
            onConfirm={handleConfirm}
          />
        ) : (
          <div
            data-slot="date-time-picker-footer"
            className={cn(styles.panelFooter, classNames?.footer)}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isCandidateDisabled(nowWall, now)}
              onClick={handleNow}
              className={classNames?.nowButton}
            >
              {labels?.now ?? defaults.now}
            </Button>
            {showActions && (
              <div className={styles.footerActions}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className={classNames?.cancelButton}
                >
                  {labels?.cancel ?? defaults.cancel}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isCandidateDisabled(draft)}
                  onClick={handleConfirm}
                  className={classNames?.confirmButton}
                >
                  {labels?.confirm ?? defaults.confirm}
                </Button>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
