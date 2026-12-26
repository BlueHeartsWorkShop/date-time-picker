"use client";

import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { ClockIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { getLocaleDirection, type TextDirection } from "@/lib/calendar-systems";
import {
  clampDateTime,
  fromZonedWallDate,
  type HourCycle,
  isDateTimeDisabled,
  isKoreanLocale,
  isValidDate,
  normalizeToGranularity,
  toZonedWallDate
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import { resolveDefaultLabels, dateTimePickerStyles as styles } from "./date-time-picker.styles";
import type { DateTimePickerPreset } from "./date-time-picker.types";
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

export interface TimePickerLabels extends TimePickerPanelLabels, PickerOverlayLabels {
  cancel?: string;
  confirm?: string;
}

export interface TimePickerProps extends PickerOverlayProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  showSeconds?: boolean;
  secondStep?: number;
  hideMinutes?: boolean;
  timePickerStyle?: TimePickerStyle;
  locale?: Locale;
  dir?: TextDirection;
  timeZone?: string;
  showTimeZone?: boolean;
  needConfirm?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
  presets?: DateTimePickerPreset[];
  labels?: TimePickerLabels;
  nowProvider?: () => Date;
}

const getNow = () => new Date();

interface TimeSelectionProps {
  options: TimePickerProps;
  value: Date | null;
  locale: Locale;
  dir: TextDirection;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

function TimeSelection({ options, value, locale, dir, onSelect, onClose }: TimeSelectionProps) {
  const {
    hourCycle,
    minuteStep,
    showSeconds,
    secondStep,
    hideMinutes,
    timePickerStyle,
    timeZone,
    minDate,
    maxDate,
    disabledTime,
    presets,
    labels,
    classNames,
    motion,
    needConfirm = true,
    nowProvider = getNow
  } = options;
  const locked = options.disabled || options.readOnly;
  const defaults = resolveDefaultLabels(locale);
  const granularity = showSeconds ? "second" : hideMinutes ? "hour" : "minute";
  const [now] = React.useState(nowProvider);
  const toWall = (date: Date) => (timeZone ? toZonedWallDate(date, timeZone) : date);
  const fromWall = (date: Date, reference: Date) => {
    const normalized = normalizeToGranularity(date, granularity);
    return timeZone ? fromZonedWallDate(normalized, timeZone, reference) : normalized;
  };
  const [draft, setDraft] = React.useState(() => {
    if (value) return value;
    const wallNow = toWall(now);
    const wallMin = minDate ? toWall(minDate) : undefined;
    const wallMax = maxDate ? toWall(maxDate) : undefined;
    return fromWall(clampDateTime(wallNow, wallMin, wallMax, granularity), now);
  });
  const current = needConfirm ? draft : (value ?? draft);
  const wall = normalizeToGranularity(toWall(current), granularity);
  const isUnavailable = (date: Date) =>
    locked || isDateTimeDisabled(date, { minDate, maxDate, disabledTime, granularity, timeZone });

  const select = (date: Date) => {
    if (isUnavailable(date)) return;
    if (needConfirm) setDraft(date);
    else onSelect(date);
  };
  const confirm = () => {
    const date = fromWall(wall, current);
    if (isUnavailable(date)) return;
    onSelect(date);
    onClose();
  };

  return (
    <div data-slot="time-picker-selection" className={classNames?.panel}>
      <TimePickerPanel
        value={wall}
        onChange={(next) => select(fromWall(next, current))}
        hourCycle={hourCycle}
        minuteStep={minuteStep}
        showSeconds={showSeconds}
        secondStep={secondStep}
        hideMinutes={hideMinutes}
        timePickerStyle={timePickerStyle}
        locale={locale}
        dir={dir}
        labels={labels}
        disabled={locked}
        disabledTime={(next) => Boolean(isUnavailable(fromWall(next, current)))}
        className={classNames?.timePanel}
        classNames={classNames}
        motion={motion}
      />
      {presets && presets.length > 0 && (
        <div
          data-slot="date-time-picker-presets"
          className={cn(styles.presetsBar, classNames?.presets)}
        >
          {presets.map((preset) => {
            const date =
              typeof preset.value === "function" ? preset.value(new Date(now)) : preset.value;
            const candidate = isValidDate(date) ? fromWall(toWall(date), date) : date;
            return (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                className={cn(styles.presetButton, classNames?.presetButton)}
                disabled={isUnavailable(candidate)}
                onClick={() => select(candidate)}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>
      )}
      {needConfirm && (
        <div
          data-slot="date-time-picker-footer"
          className={cn(styles.panelFooter, classNames?.footer)}
        >
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className={classNames?.cancelButton}
          >
            {labels?.cancel ?? defaults.cancel}
          </Button>
          <Button
            type="button"
            onClick={confirm}
            disabled={isUnavailable(fromWall(wall, current))}
            className={classNames?.confirmButton}
          >
            {labels?.confirm ?? defaults.confirm}
          </Button>
        </div>
      )}
    </div>
  );
}

export const TimePicker = React.forwardRef<HTMLButtonElement, TimePickerProps>(
  function TimePicker(options, ref) {
    const {
      value,
      defaultValue = null,
      onChange,
      locale = ko,
      dir = getLocaleDirection(locale),
      timeZone,
      showTimeZone,
      hourCycle = 12,
      hideMinutes,
      showSeconds,
      placeholder,
      labels
    } = options;
    const overlay = usePickerOverlay(options);
    const [localValue, setLocalValue] = React.useState(defaultValue);
    const rawValue = value === undefined ? localValue : value;
    const current = isValidDate(rawValue) ? rawValue : null;
    const defaults = resolveDefaultLabels(locale);
    const korean = isKoreanLocale(locale);
    const title = labels?.dialogTitle ?? (korean ? "시간 선택" : "Select time");

    const commit = (next: Date | null) => {
      if (options.disabled || options.readOnly) return;
      if (value === undefined) setLocalValue(next);
      onChange?.(next);
    };
    const formatSummary = (date: Date) => {
      const formatOptions: Intl.DateTimeFormatOptions = {
        hour: hourCycle === 24 ? "2-digit" : "numeric",
        hourCycle: hourCycle === 24 ? "h23" : "h12",
        minute: hideMinutes ? undefined : "2-digit",
        second: showSeconds ? "2-digit" : undefined,
        timeZone,
        timeZoneName: showTimeZone ? "short" : undefined
      };
      try {
        return new Intl.DateTimeFormat(locale.code, formatOptions).format(date);
      } catch {
        return new Intl.DateTimeFormat(locale.code, {
          ...formatOptions,
          timeZone: undefined
        }).format(date);
      }
    };
    const summary = current ? formatSummary(current) : (placeholder ?? title);

    return (
      <PickerOverlay
        options={options}
        overlay={overlay}
        triggerRef={ref}
        dir={dir}
        summary={summary}
        formValues={current ? [current] : []}
        icon={<ClockIcon className="size-4" />}
        onClear={options.clearable ? () => commit(null) : undefined}
        onFormReset={value === undefined ? () => setLocalValue(defaultValue) : undefined}
        labels={{
          clear: labels?.clear ?? defaults.clear,
          close: labels?.close ?? defaults.close,
          dialogTitle: title,
          dialogDescription:
            labels?.dialogDescription ??
            (korean ? "시계에서 시간을 고르세요." : "Choose a time from the clock.")
        }}
      >
        <TimeSelection
          key={options.needConfirm === false ? timeZone : `${current?.getTime()}-${timeZone}`}
          options={options}
          value={current}
          locale={locale}
          dir={dir}
          onSelect={commit}
          onClose={() => overlay.setOpen(false)}
        />
      </PickerOverlay>
    );
  }
);
