import {
  buildCalendarLocaleTag,
  type CalendarNumerals,
  type CalendarSystem,
  type LocaleInput,
  normalizeLocalizedDigits
} from "./calendar-systems.js";
import {
  constructFrom,
  createLocalDate,
  createUtcDate,
  startOfDay,
  WallDate
} from "./date-construction.js";

export type HourCycle = 12 | 24;
export type Meridiem = "AM" | "PM";
export type DateTimeGranularity = "day" | "hour" | "minute" | "second";

export interface DateTimeRange {
  from: Date | null;
  to: Date | null;
}

export function isValidDate(date: Date | null | undefined): date is Date {
  return date instanceof Date && Number.isFinite(date.getTime());
}

export function normalizeToMinute(date: Date): Date {
  return normalizeToGranularity(date, "minute");
}

export function normalizeToGranularity(
  date: Date,
  granularity: DateTimeGranularity = "minute"
): Date {
  const normalized = constructFrom(date, date.getTime());
  if (granularity === "day") normalized.setHours(0, 0, 0, 0);
  else if (granularity === "hour") normalized.setMinutes(0, 0, 0);
  else if (granularity === "second") normalized.setMilliseconds(0);
  else normalized.setSeconds(0, 0);
  return normalized;
}

export function getMeridiem(date: Date): Meridiem {
  return date.getHours() >= 12 ? "PM" : "AM";
}

export function getDisplayHour(date: Date, hourCycle: HourCycle): number {
  const hours = date.getHours();
  if (hourCycle === 24) {
    return hours;
  }
  const mod = hours % 12;
  return mod === 0 ? 12 : mod;
}

export function setHourInCycle(
  date: Date,
  displayHour: number,
  hourCycle: HourCycle,
  meridiem?: Meridiem,
  preserveSeconds = false
): Date {
  const next = preserveSeconds ? normalizeToGranularity(date, "second") : normalizeToMinute(date);
  if (!Number.isFinite(displayHour)) {
    return next;
  }

  if (hourCycle === 24) {
    const clamped = Math.min(23, Math.max(0, Math.trunc(displayHour)));
    next.setHours(clamped);
    return next;
  }

  const clamped12 = Math.min(12, Math.max(1, Math.trunc(displayHour)));
  const targetMeridiem = meridiem ?? getMeridiem(next);
  const hour24 =
    targetMeridiem === "AM"
      ? clamped12 === 12
        ? 0
        : clamped12
      : clamped12 === 12
        ? 12
        : clamped12 + 12;

  next.setHours(hour24);
  return next;
}

export function setMinutesValue(date: Date, minutes: number, preserveSeconds = false): Date {
  const next = preserveSeconds ? normalizeToGranularity(date, "second") : normalizeToMinute(date);
  if (!Number.isFinite(minutes)) {
    return next;
  }
  const clamped = Math.min(59, Math.max(0, Math.trunc(minutes)));
  next.setMinutes(clamped);
  return next;
}

export function setSecondsValue(date: Date, seconds: number): Date {
  const next = normalizeToGranularity(date, "second");
  if (!Number.isFinite(seconds)) {
    return next;
  }
  const clamped = Math.min(59, Math.max(0, Math.trunc(seconds)));
  next.setSeconds(clamped);
  return next;
}

export function toggleMeridiem(
  date: Date,
  targetMeridiem: Meridiem,
  preserveSeconds = false
): Date {
  const next = preserveSeconds ? normalizeToGranularity(date, "second") : normalizeToMinute(date);
  if (getMeridiem(next) === targetMeridiem) {
    return next;
  }
  const hours = next.getHours();
  next.setHours(targetMeridiem === "PM" ? hours + 12 : hours - 12);
  return next;
}

export function mergeDatePreserveTime(
  selectedDay: Date,
  timeSource: Date,
  preserveSeconds = false
): Date {
  const args = [
    selectedDay.getFullYear(),
    selectedDay.getMonth(),
    selectedDay.getDate(),
    timeSource.getHours(),
    timeSource.getMinutes(),
    preserveSeconds ? timeSource.getSeconds() : 0
  ] as const;
  return selectedDay instanceof WallDate || timeSource instanceof WallDate
    ? new WallDate(createUtcDate(...args).getTime())
    : createLocalDate(...args);
}

export function normalizeMinuteStep(minuteStep = 1): number {
  return Number.isInteger(minuteStep) && minuteStep >= 1 && minuteStep <= 30 ? minuteStep : 1;
}

export function generateHourOptions(hourCycle: HourCycle): number[] {
  if (hourCycle === 24) {
    return Array.from({ length: 24 }, (_, index) => index);
  }
  return Array.from({ length: 12 }, (_, index) => index + 1);
}

export function generateMinuteOptions(minuteStep = 1): number[] {
  const step = normalizeMinuteStep(minuteStep);
  const options: number[] = [];
  for (let minute = 0; minute < 60; minute += step) {
    options.push(minute);
  }
  return options;
}

export function generateSecondOptions(secondStep = 1): number[] {
  return generateMinuteOptions(secondStep);
}

export function parseTimeSegmentInput(
  raw: string,
  segment: "hour" | "minute" | "second",
  hourCycle: HourCycle
): number | null {
  const trimmed = normalizeLocalizedDigits(raw).trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const numeric = Number.parseInt(trimmed, 10);
  if (segment === "minute" || segment === "second") {
    return numeric >= 0 && numeric <= 59 ? numeric : null;
  }

  if (hourCycle === 24) {
    return numeric >= 0 && numeric <= 23 ? numeric : null;
  }

  return numeric >= 1 && numeric <= 12 ? numeric : null;
}

export function stepTimeSegment(
  date: Date,
  segment: "hour" | "minute" | "second",
  delta: 1 | -1,
  step = 1,
  preserveSeconds = false
): Date {
  const next =
    segment === "second" || preserveSeconds
      ? normalizeToGranularity(date, "second")
      : normalizeToMinute(date);

  if (segment === "hour") {
    const nextHour = (next.getHours() + delta + 24) % 24;
    next.setHours(nextHour);
    return next;
  }

  const normalizedStep = normalizeMinuteStep(step);
  if (segment === "second") {
    const nextSecond = (next.getSeconds() + delta * normalizedStep + 60) % 60;
    next.setSeconds(nextSecond);
    return next;
  }

  const nextMinute = (next.getMinutes() + delta * normalizedStep + 60) % 60;
  next.setMinutes(nextMinute);
  return next;
}

export function clampDateTime(
  date: Date,
  minDate?: Date,
  maxDate?: Date,
  granularity: DateTimeGranularity = "minute"
): Date {
  const normalized = normalizeToGranularity(date, granularity);

  if (minDate) {
    const minNormalized = normalizeToGranularity(minDate, granularity);
    if (normalized.getTime() < minNormalized.getTime()) {
      return minNormalized;
    }
  }

  if (maxDate) {
    const maxNormalized = normalizeToGranularity(maxDate, granularity);
    if (normalized.getTime() > maxNormalized.getTime()) {
      return maxNormalized;
    }
  }

  return normalized;
}

export function normalizeDateTimeRange(range: DateTimeRange): DateTimeRange {
  const from = isValidDate(range.from) ? range.from : null;
  const to = isValidDate(range.to) ? range.to : null;
  if (from && to && from.getTime() > to.getTime()) {
    return { from: to, to: from };
  }
  return { from, to };
}

export interface TimeConstraintOptions {
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
  granularity?: DateTimeGranularity;
}

export interface DateTimeConstraintOptions extends TimeConstraintOptions {
  disablePast?: boolean;
  disableFuture?: boolean;
  disabledDate?: (day: Date) => boolean;
  timeZone?: string;
  now?: Date;
}

export function getDateTimeBounds({
  minDate,
  maxDate,
  disablePast,
  disableFuture,
  now
}: DateTimeConstraintOptions) {
  const validMin = isValidDate(minDate) ? minDate : undefined;
  const validMax = isValidDate(maxDate) ? maxDate : undefined;
  if (!disablePast && !disableFuture) return { minDate: validMin, maxDate: validMax };
  const reference = isValidDate(now) ? now : new Date();
  return {
    minDate: disablePast && (!validMin || reference > validMin) ? reference : validMin,
    maxDate: disableFuture && (!validMax || reference < validMax) ? reference : validMax
  };
}

export function isTimeDisabled(candidate: Date, options?: TimeConstraintOptions): boolean {
  if (!isValidDate(candidate)) return true;
  const granularity = options?.granularity;
  const normalized = normalizeToGranularity(candidate, granularity);
  const { minDate, maxDate, disabledTime } = options ?? {};
  const validMin = isValidDate(minDate) ? minDate : undefined;
  const validMax = isValidDate(maxDate) ? maxDate : undefined;

  return (
    (validMin !== undefined && normalized < normalizeToGranularity(validMin, granularity)) ||
    (validMax !== undefined && normalized > normalizeToGranularity(validMax, granularity)) ||
    (disabledTime?.(normalized) ?? false)
  );
}

/** Callbacks receive wall dates in the configured time zone. */
export function isDateTimeDisabled(
  candidate: Date,
  options: DateTimeConstraintOptions = {}
): boolean {
  if (!isValidDate(candidate)) return true;

  const { timeZone, disabledDate, disabledTime, granularity = "minute" } = options;
  const { minDate, maxDate } = getDateTimeBounds(options);
  if (!minDate && !maxDate && !disabledDate && !disabledTime) return false;

  const toWall = (date: Date) => (timeZone ? toZonedWallDate(date, timeZone) : date);
  const wall = toWall(candidate);
  if (disabledDate?.(startOfDay(wall))) return true;
  const normalizedWall = normalizeToGranularity(wall, granularity);

  // Day bounds use the requested calendar day. Finer bounds must preserve
  // instant order even when the clock moves backward during a fold.
  const toComparable = (date: Date, normalized: Date) =>
    timeZone && granularity !== "day" ? fromZonedWallDate(normalized, timeZone, date) : normalized;
  if (minDate || maxDate) {
    const comparable = toComparable(candidate, normalizedWall);
    const comparableBound = (date: Date) =>
      toComparable(date, normalizeToGranularity(toWall(date), granularity));
    if (
      (minDate && comparable < comparableBound(minDate)) ||
      (maxDate && comparable > comparableBound(maxDate))
    )
      return true;
  }
  return disabledTime?.(normalizedWall) ?? false;
}

export function isMinuteDisabled(
  date: Date,
  minute: number,
  options?: TimeConstraintOptions
): boolean {
  return isTimeDisabled(setMinutesValue(date, minute, options?.granularity === "second"), options);
}

export function isHourDisabled(
  date: Date,
  displayHour: number,
  hourCycle: HourCycle,
  meridiem: Meridiem,
  options?: TimeConstraintOptions & { minuteStep?: number }
): boolean {
  const minuteOptions = generateMinuteOptions(options?.minuteStep);
  const preserveSeconds = options?.granularity === "second";
  const hourCandidate = setHourInCycle(date, displayHour, hourCycle, meridiem, preserveSeconds);
  return minuteOptions.every((minute) =>
    isTimeDisabled(setMinutesValue(hourCandidate, minute, preserveSeconds), options)
  );
}

export function isMeridiemDisabled(
  date: Date,
  targetMeridiem: Meridiem,
  options?: TimeConstraintOptions & { minuteStep?: number }
): boolean {
  return generateHourOptions(12).every((hour) =>
    isHourDisabled(date, hour, 12, targetMeridiem, options)
  );
}

export function isDateDisabled(
  day: Date,
  minDate?: Date,
  maxDate?: Date,
  disabledDate?: (date: Date) => boolean
): boolean {
  if (!isValidDate(day)) {
    return true;
  }
  const dayStart = startOfDay(day).getTime();

  if (isValidDate(minDate) && dayStart < startOfDay(minDate).getTime()) {
    return true;
  }

  if (isValidDate(maxDate) && dayStart > startOfDay(maxDate).getTime()) {
    return true;
  }

  return disabledDate ? disabledDate(day) : false;
}

const zonedFormatters = new Map<string, Intl.DateTimeFormat>();

function getZonedWallTimestamp(date: Date, timeZone: string): number {
  let formatter = zonedFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      era: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    if (zonedFormatters.size >= 128) zonedFormatters.delete(zonedFormatters.keys().next().value!);
    zonedFormatters.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;
  const year = Number(read("year"));
  return createUtcDate(
    read("era") === "BC" ? 1 - year : year,
    Number(read("month")) - 1,
    Number(read("day")),
    Number(read("hour")) % 24,
    Number(read("minute")),
    Number(read("second")),
    date.getUTCMilliseconds()
  ).getTime();
}

function getTag(locale?: LocaleInput): string {
  return (typeof locale === "string" ? locale : locale?.code) ?? "en-US";
}

export function getTimeZoneShortName(date: Date, timeZone: string, locale?: LocaleInput): string {
  try {
    const formatter = new Intl.DateTimeFormat(getTag(locale), {
      timeZone,
      timeZoneName: "short"
    });
    const part = formatter.formatToParts(date).find((item) => item.type === "timeZoneName");
    return part?.value ?? "";
  } catch {
    return "";
  }
}

/** The result exposes wall-clock fields through Date getters and setters. */
export function toZonedWallDate(date: Date, timeZone: string): Date {
  try {
    return new WallDate(getZonedWallTimestamp(date, timeZone));
  } catch {
    return new Date(date.getTime());
  }
}

/** Resolve a wall time using the reference offset in a fold, otherwise the earlier
 * occurrence. In a gap, move forward by the offset change.
 */
export function fromZonedWallDate(
  wallDate: Date,
  timeZone: string,
  referenceDate?: Date | null
): Date {
  try {
    const target =
      wallDate instanceof WallDate
        ? wallDate.getTime()
        : createUtcDate(
            wallDate.getFullYear(),
            wallDate.getMonth(),
            wallDate.getDate(),
            wallDate.getHours(),
            wallDate.getMinutes(),
            wallDate.getSeconds(),
            wallDate.getMilliseconds()
          ).getTime();
    const wallAt = (instant: number) => getZonedWallTimestamp(new Date(instant), timeZone);
    const offsetAt = (instant: number) => wallAt(instant) - instant;
    if (isValidDate(referenceDate)) {
      const reference = referenceDate.getTime();
      const candidate = target - offsetAt(reference);
      if (candidate === reference || wallAt(candidate) === target) return new Date(candidate);
    }

    // Sample both sides of a possible transition, including non-hour changes.
    const day = 86_400_000;
    const offsets = new Set([offsetAt(target - day), offsetAt(target), offsetAt(target + day)]);
    let exact = Infinity;
    let later = Infinity;
    let forwardShift = Infinity;
    for (const offset of offsets) {
      const candidate = target - offset;
      const difference = wallAt(candidate) - target;
      if (difference === 0) exact = Math.min(exact, candidate);
      if (difference > 0 && difference < forwardShift) {
        later = candidate;
        forwardShift = difference;
      }
    }
    return new Date(Number.isFinite(exact) ? exact : later);
  } catch {
    return new Date(wallDate.getTime());
  }
}

function formatWithIntl(
  date: Date,
  localeTag: string,
  hourCycle: HourCycle,
  granularity: DateTimeGranularity,
  timeZone?: string
): string {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "short",
    timeZone
  };
  if (granularity !== "day") {
    options.hour = "2-digit";
    options.hourCycle = hourCycle === 24 ? "h23" : "h12";
    if (granularity !== "hour") options.minute = "2-digit";
    if (granularity === "second") options.second = "2-digit";
  }
  try {
    return new Intl.DateTimeFormat(localeTag, options).format(date);
  } catch {
    // An unknown time zone falls back to the local one.
    return new Intl.DateTimeFormat(localeTag, {
      ...options,
      timeZone: undefined
    }).format(date);
  }
}

/** `Intl`-based display text. Unlike the React package it takes no date-fns format string. */
export function formatDateTimeDisplay(
  date: Date | null | undefined,
  options: {
    locale?: LocaleInput;
    hourCycle?: HourCycle;
    granularity?: DateTimeGranularity;
    timeZone?: string;
    showTimeZone?: boolean;
    calendar?: CalendarSystem;
    numerals?: CalendarNumerals;
  } = {}
): string {
  if (!isValidDate(date)) {
    return "";
  }
  const { locale, timeZone } = options;
  const formatted = formatWithIntl(
    date,
    buildCalendarLocaleTag(getTag(locale), options.calendar ?? "gregory", options.numerals),
    options.hourCycle ?? 12,
    options.granularity ?? "minute",
    timeZone
  );

  if (timeZone && options.showTimeZone) {
    const tzName = getTimeZoneShortName(date, timeZone, locale);
    return tzName ? `${formatted} (${tzName})` : formatted;
  }

  return formatted;
}

export function padTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** `YYYY-MM-DDTHH:mm[:ss]` wall time in `timeZone`, as used by `datetime-local` inputs. */
export function toDateTimeInputValue(
  date: Date | null | undefined,
  timeZone?: string,
  withSeconds = false
): string {
  if (!isValidDate(date)) return "";
  const wall = timeZone ? toZonedWallDate(date, timeZone) : date;
  const day = [
    String(wall.getFullYear()).padStart(4, "0"),
    padTwoDigits(wall.getMonth() + 1),
    padTwoDigits(wall.getDate())
  ].join("-");
  const time = `${padTwoDigits(wall.getHours())}:${padTwoDigits(wall.getMinutes())}`;
  return `${day}T${time}${withSeconds ? `:${padTwoDigits(wall.getSeconds())}` : ""}`;
}

const DATE_TIME_INPUT =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/;

/**
 * Parses `YYYY-MM-DD[ T]HH:mm[:ss]` as wall time in `timeZone`, or an ISO string with an
 * explicit offset as an instant. Returns `null` for anything else.
 */
export function parseDateTimeInput(
  text: string,
  timeZone?: string,
  referenceDate?: Date | null
): Date | null {
  const input = normalizeLocalizedDigits(text).trim();
  const match = DATE_TIME_INPUT.exec(input);
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map((part) => Number(part ?? 0)) as [number, number, number, number, number, number];
  const check = createUtcDate(year, month - 1, day);
  if (check.getUTCMonth() !== month - 1 || hour > 23 || minute > 59 || second > 59) return null;
  if (match[7]) {
    const instant = new Date(input.replace(" ", "T"));
    return isValidDate(instant) ? instant : null;
  }
  return timeZone
    ? fromZonedWallDate(
        new WallDate(createUtcDate(year, month - 1, day, hour, minute, second).getTime()),
        timeZone,
        referenceDate
      )
    : createLocalDate(year, month - 1, day, hour, minute, second);
}
