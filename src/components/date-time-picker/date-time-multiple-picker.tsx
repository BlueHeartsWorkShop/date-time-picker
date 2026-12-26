"use client";

import { addYears, type Locale, startOfDay } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarDaysIcon, XIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Calendar, keepOverlayOpenForQuickJump } from "@/components/ui/calendar";
import {
  buildCalendarLocaleTag,
  type CalendarNumerals,
  type CalendarSystem,
  getLocaleDirection,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  fromZonedWallDate,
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
import {
  PickerOverlay,
  type PickerOverlayLabels,
  type PickerOverlayProps,
  usePickerOverlay
} from "./picker-overlay";
import {
  TimePickerPanel,
  type TimePickerPanelLabels,
  type TimePickerStyle
} from "./time-picker-panel";

export interface DateTimeMultiplePickerLabels extends TimePickerPanelLabels, PickerOverlayLabels {
  selected?: string;
  selectedCount?: (count: number) => string;
  removeDate?: (formattedDate: string) => string;
  clearAll?: string;
  cancel?: string;
  confirm?: string;
}

export interface DateTimeMultiplePickerPanelProps extends DateTimePickerDesignProps {
  value?: Date[];
  defaultValue?: Date[];
  onChange?: (dates: Date[]) => void;
  onConfirm?: (dates: Date[]) => void;
  onCancel?: () => void;
  minSelected?: number;
  maxSelected?: number;
  showTime?: boolean;
  hourCycle?: HourCycle;
  minuteStep?: number;
  showSeconds?: boolean;
  timePickerStyle?: TimePickerStyle;
  quickJump?: boolean;
  locale?: Locale;
  dir?: TextDirection;
  calendar?: CalendarSystem;
  numerals?: CalendarNumerals;
  showWeekNumber?: boolean;
  ISOWeek?: boolean;
  weekendDays?: readonly number[];
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  numberOfMonths?: number;
  timeZone?: string;
  minDate?: Date;
  maxDate?: Date;
  disablePast?: boolean;
  disableFuture?: boolean;
  disabledDate?: (date: Date) => boolean;
  disabled?: boolean;
  readOnly?: boolean;
  showFooter?: boolean;
  showActions?: boolean;
  labels?: DateTimeMultiplePickerLabels;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export interface DateTimeMultiplePickerProps
  extends DateTimeMultiplePickerPanelProps,
    PickerOverlayProps {}

const getNow = () => new Date();
const dayKey = (wall: Date) => startOfDay(wall).getTime();
const toWallDate = (date: Date, timeZone?: string) =>
  timeZone ? toZonedWallDate(date, timeZone) : date;

function uniqueDates(dates: Date[], timeZone?: string) {
  const seen = new Set<number>();
  return dates.filter((date) => {
    if (!isValidDate(date)) return false;
    const key = dayKey(toWallDate(date, timeZone));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function formatDateLabel(
  wallDate: Date,
  locale: Locale,
  calendar?: CalendarSystem,
  numerals?: CalendarNumerals
) {
  const tag = buildCalendarLocaleTag(locale.code, calendar, numerals);
  // Format the wall fields without converting the calendar day back to the host zone.
  const date = new Date(0);
  date.setUTCFullYear(wallDate.getFullYear(), wallDate.getMonth(), wallDate.getDate());
  return new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function DateTimeMultiplePickerPanel(props: DateTimeMultiplePickerPanelProps) {
  const {
    value,
    defaultValue = [],
    onChange,
    onConfirm,
    onCancel,
    minSelected = 0,
    maxSelected = Infinity,
    showTime = false,
    hourCycle,
    minuteStep,
    showSeconds,
    timePickerStyle,
    quickJump,
    locale = ko,
    dir = getLocaleDirection(locale),
    calendar,
    numerals,
    showWeekNumber,
    ISOWeek,
    weekendDays,
    weekStartsOn,
    numberOfMonths,
    timeZone,
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    disabledDate,
    disabled = false,
    readOnly = false,
    showFooter = true,
    showActions = true,
    labels,
    nowProvider = getNow,
    style,
    className,
    classNames,
    orientation,
    motion
  } = props;
  const locked = disabled || readOnly;
  const [localValue, setLocalValue] = React.useState<Date[]>(defaultValue);
  const [emptyTime, setEmptyTime] = React.useState<Date>();
  const defaults = resolveDefaultLabels(locale);
  const korean = isKoreanLocale(locale);
  const now = nowProvider();
  const toWall = (date: Date) => toWallDate(date, timeZone);
  const fromWall = (date: Date, reference: Date) =>
    timeZone ? fromZonedWallDate(date, timeZone, reference) : date;
  const dates = uniqueDates(value ?? localValue, timeZone);
  const selected = dates.map(toWall);
  const nowWall = toWall(now);
  const granularity = showTime ? (showSeconds ? "second" : "minute") : "day";
  const constraints = {
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    disabledDate,
    timeZone,
    granularity
  } as const;
  const bounds = getDateTimeBounds({ ...constraints, now });
  const wallMin = bounds.minDate && toWall(bounds.minDate);
  const wallMax = bounds.maxDate && toWall(bounds.maxDate);
  const initialMonth = selected[0] ?? nowWall;
  const sharedTime = normalizeToGranularity(selected[0] ?? emptyTime ?? nowWall, granularity);
  const canRemoveDate = (date: Date) =>
    !locked && (dates.length > minSelected || isDateTimeDisabled(date, { ...constraints, now }));
  const canConfirm = (actionNow: Date) =>
    !locked &&
    dates.length >= minSelected &&
    dates.length <= maxSelected &&
    dates.every((date) => !isDateTimeDisabled(date, { ...constraints, now: actionNow }));

  const change = (next: Date[]) => {
    if (locked) return;
    if (value === undefined) setLocalValue(next);
    onChange?.(next);
  };
  const remove = (index: number) => {
    const target = dates[index];
    if (target && canRemoveDate(target)) change(dates.filter((_, i) => i !== index));
  };
  const applyTime = (day: Date, time: Date, reference: Date) =>
    fromWall(mergeDatePreserveTime(day, time, showSeconds), reference);
  const isDayUnavailable = (day: Date) => {
    if (locked || isDateDisabled(day, wallMin, wallMax, disabledDate)) return true;
    if (showTime && dates.length >= 1) {
      const reference = fromWall(startOfDay(day), now);
      const candidate = applyTime(day, sharedTime, reference);
      return isDateTimeDisabled(candidate, { ...constraints, now });
    }
    return false;
  };

  const selectDay = (_selection: Date[] | undefined, day: Date) => {
    if (locked) return;
    const index = selected.findIndex((item) => dayKey(item) === dayKey(day));
    if (index !== -1) {
      remove(index);
      return;
    }
    if (dates.length >= maxSelected || isDayUnavailable(day)) return;
    const reference = fromWall(startOfDay(day), now);
    let next = showTime ? applyTime(day, sharedTime, reference) : reference;
    const actionConstraints = { ...constraints, now: nowProvider() };
    if (showTime && dates.length === 0 && isDateTimeDisabled(next, actionConstraints)) {
      // The first day can initialize the shared time at a boundary.
      const { minDate: min, maxDate: max } = getDateTimeBounds(actionConstraints);
      if (min && next < min) next = min;
      if (max && next > max) next = max;
      const clamped = fromWall(normalizeToGranularity(toWall(next), granularity), next);
      if (dayKey(toWall(clamped)) !== dayKey(day)) return;
      next = clamped;
    }
    if (!isDateTimeDisabled(next, actionConstraints)) change([...dates, next]);
  };

  const withSharedTime = (time: Date) => dates.map((date) => applyTime(toWall(date), time, date));
  const updateTime = (time: Date) => {
    if (locked) return;
    if (dates.length === 0) {
      setEmptyTime(time);
      return;
    }
    const next = withSharedTime(time);
    const actionConstraints = { ...constraints, now: nowProvider() };
    if (next.every((date) => !isDateTimeDisabled(date, actionConstraints))) change(next);
  };

  return (
    <div
      data-slot="date-time-picker-panel"
      {...resolveDesignDataAttrs(props)}
      dir={dir}
      style={style}
      className={cn(styles.panelRoot, resolveDesignClasses(props), classNames?.panel, className)}
    >
      <div className={orientation === "vertical" ? styles.panelBodyVertical : styles.panelBody}>
        <div
          data-slot="date-time-picker-calendar"
          className={cn(styles.calendarWrapper, classNames?.calendar)}
        >
          <Calendar
            mode="multiple"
            selected={selected}
            onSelect={selectDay}
            disabled={isDayUnavailable}
            today={nowWall}
            defaultMonth={initialMonth}
            startMonth={wallMin ?? addYears(initialMonth, -50)}
            endMonth={wallMax ?? addYears(initialMonth, 50)}
            captionLayout="dropdown"
            locale={locale}
            dir={dir}
            calendar={calendar}
            numerals={numerals}
            showWeekNumber={showWeekNumber}
            ISOWeek={ISOWeek}
            weekendDays={weekendDays}
            weekStartsOn={weekStartsOn}
            numberOfMonths={numberOfMonths}
            quickJump={quickJump}
          />
        </div>
        {showTime && (
          <TimePickerPanel
            value={sharedTime}
            onChange={updateTime}
            hourCycle={hourCycle}
            minuteStep={minuteStep}
            showSeconds={showSeconds}
            timePickerStyle={timePickerStyle}
            locale={locale}
            dir={dir}
            labels={labels}
            disabled={locked}
            disabledTime={(time) =>
              withSharedTime(time).some((date) => isDateTimeDisabled(date, { ...constraints, now }))
            }
            motion={motion}
            className={classNames?.timePanel}
            classNames={classNames}
          />
        )}
      </div>
      {dates.length > 0 && (
        <ul aria-label={labels?.selected ?? defaults.selected} className={styles.selectedList}>
          {selected.map((day, index) => {
            const formatted = formatDateLabel(day, locale, calendar, numerals);
            const targetDate = dates[index];
            const removable = targetDate ? canRemoveDate(targetDate) : false;
            return (
              <li key={dayKey(day)} className={styles.selectedChip}>
                {formatted}
                <button
                  type="button"
                  disabled={!removable}
                  aria-label={
                    labels?.removeDate?.(formatted) ??
                    (korean ? `${formatted} 제거` : `Remove ${formatted}`)
                  }
                  className={styles.selectedChipRemove}
                  onClick={() => remove(index)}
                >
                  <XIcon aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {showFooter && (
        <div
          data-slot="date-time-picker-footer"
          className={cn(styles.panelFooter, classNames?.footer)}
        >
          {dates.length > 0 && minSelected <= 0 && (
            <Button type="button" variant="ghost" disabled={locked} onClick={() => change([])}>
              {labels?.clearAll ?? (korean ? "모두 지우기" : "Clear all")}
            </Button>
          )}
          {showActions && onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className={classNames?.cancelButton}
            >
              {labels?.cancel ?? defaults.cancel}
            </Button>
          )}
          {showActions && onConfirm && (
            <Button
              type="button"
              disabled={!canConfirm(now)}
              onClick={() => {
                if (canConfirm(nowProvider())) onConfirm(dates);
              }}
              className={classNames?.confirmButton}
            >
              {labels?.confirm ?? defaults.confirm}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export const DateTimeMultiplePicker = React.forwardRef<
  HTMLButtonElement,
  DateTimeMultiplePickerProps
>(function DateTimeMultiplePicker(options, ref) {
  const {
    value,
    defaultValue = [],
    onChange,
    onConfirm,
    onCancel,
    minSelected = 0,
    timeZone,
    calendar,
    numerals,
    locale = ko,
    dir = getLocaleDirection(locale),
    labels,
    placeholder,
    quickJump
  } = options;
  const overlay = usePickerOverlay(options);
  const [localValue, setLocalValue] = React.useState(defaultValue);
  const dates = uniqueDates(value ?? localValue, timeZone);
  const [firstDate] = dates;
  const defaults = resolveDefaultLabels(locale);
  const korean = isKoreanLocale(locale);
  const title = labels?.dialogTitle ?? (korean ? "날짜 선택" : "Select dates");
  const summary = !firstDate
    ? (placeholder ?? title)
    : dates.length === 1
      ? formatDateLabel(toWallDate(firstDate, timeZone), locale, calendar, numerals)
      : (labels?.selectedCount?.(dates.length) ??
        (korean ? `${dates.length}개 날짜 선택됨` : `${dates.length} dates selected`));

  const commit = (next: Date[]) => {
    if (options.disabled || options.readOnly) return;
    if (value === undefined) setLocalValue(next);
    onChange?.(next);
  };

  return (
    <PickerOverlay
      options={options}
      overlay={overlay}
      triggerRef={ref}
      dir={dir}
      summary={summary}
      formValues={dates}
      icon={<CalendarDaysIcon className="size-4" />}
      onClear={options.clearable && minSelected <= 0 ? () => commit([]) : undefined}
      onFormReset={value === undefined ? () => setLocalValue(defaultValue) : undefined}
      onEscapeKeyDown={quickJump ? keepOverlayOpenForQuickJump : undefined}
      labels={{
        clear: labels?.clear ?? defaults.clear,
        close: labels?.close ?? defaults.close,
        dialogTitle: title,
        dialogDescription:
          labels?.dialogDescription ??
          (korean ? "달력에서 날짜를 고르세요." : "Choose dates from the calendar.")
      }}
    >
      <DateTimeMultiplePickerPanel
        {...options}
        locale={locale}
        dir={dir}
        disabled={options.disabled || options.readOnly}
        value={dates}
        onChange={commit}
        onConfirm={(confirmed) => {
          onConfirm?.(confirmed);
          overlay.setOpen(false);
        }}
        onCancel={() => {
          onCancel?.();
          overlay.setOpen(false);
        }}
        className={undefined}
        style={undefined}
      />
    </PickerOverlay>
  );
});
