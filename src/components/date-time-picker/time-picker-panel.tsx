import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  getLocaleDirection,
  normalizeLocalizedDigits,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  generateHourOptions,
  generateMinuteOptions,
  generateSecondOptions,
  getDisplayHour,
  getMeridiem,
  type HourCycle,
  isTimeDisabled,
  type Meridiem,
  normalizeToGranularity,
  padTwoDigits,
  parseTimeSegmentInput,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue,
  stepTimeSegment,
  toggleMeridiem
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  type DateTimePickerClassNames,
  type DateTimePickerMotion,
  dtpMotionClassMap,
  resolveDefaultLabels,
  dateTimePickerStyles as styles
} from "./date-time-picker.styles";

export type TimePickerStyle = "list" | "wheel";

export interface TimePickerPanelLabels {
  hour?: string;
  minute?: string;
  second?: string;
  meridiem?: string;
  am?: string;
  pm?: string;
}

export interface TimePickerPanelProps {
  value: Date;
  onChange: (next: Date) => void;
  hourCycle?: HourCycle;
  timePickerStyle?: TimePickerStyle;
  minuteStep?: number;
  showSeconds?: boolean;
  secondStep?: number;
  hideMinutes?: boolean;
  locale?: Locale;
  dir?: TextDirection;
  labels?: TimePickerPanelLabels;
  minDate?: Date;
  maxDate?: Date;
  disabledTime?: (date: Date) => boolean;
  disabled?: boolean;
  className?: string;
  classNames?: Pick<
    DateTimePickerClassNames,
    "timeInput" | "meridiemGroup" | "meridiemButton" | "timeOption"
  >;
  style?: React.CSSProperties;
  motion?: DateTimePickerMotion;
}

export function TimePickerPanel({
  value,
  onChange,
  hourCycle = 12,
  timePickerStyle = "list",
  minuteStep = 1,
  showSeconds = false,
  secondStep = 1,
  hideMinutes = false,
  locale = ko,
  dir,
  labels,
  minDate,
  maxDate,
  disabledTime,
  disabled = false,
  className,
  classNames,
  style,
  motion
}: TimePickerPanelProps) {
  const wheel = timePickerStyle === "wheel";
  const defaults = resolveDefaultLabels(locale);
  const hourLabel = labels?.hour ?? defaults.hour;
  const minuteLabel = labels?.minute ?? defaults.minute;
  const secondLabel = labels?.second ?? defaults.second;
  const meridiemLabel = labels?.meridiem ?? defaults.meridiem;
  const amLabel = labels?.am ?? defaults.am;
  const pmLabel = labels?.pm ?? defaults.pm;
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const listSuffix = defaults.listSuffix;

  const preserveSeconds = showSeconds;
  const granularity = showSeconds ? "second" : hideMinutes ? "hour" : "minute";

  const currentMeridiem = getMeridiem(value);
  const currentDisplayHour = getDisplayHour(value, hourCycle);
  const currentMinute = value.getMinutes();
  const currentSecond = value.getSeconds();

  const constraints = { minDate, maxDate, disabledTime, granularity } as const;
  const optionAvailability = new Map<number, boolean>();
  const isOptionDisabled = (candidate: Date) => {
    if (disabled) return true;
    const key = normalizeToGranularity(candidate, granularity).getTime();
    let unavailable = optionAvailability.get(key);
    if (unavailable === undefined) {
      unavailable = isTimeDisabled(candidate, constraints);
      optionAvailability.set(key, unavailable);
    }
    return unavailable;
  };

  const hourInputRef = React.useRef<HTMLInputElement>(null);
  const minuteInputRef = React.useRef<HTMLInputElement>(null);
  const secondInputRef = React.useRef<HTMLInputElement>(null);
  const hourFocusedRef = React.useRef(false);
  const minuteFocusedRef = React.useRef(false);
  const secondFocusedRef = React.useRef(false);
  const hourListRef = React.useRef<HTMLDivElement>(null);
  const minuteListRef = React.useRef<HTMLDivElement>(null);
  const secondListRef = React.useRef<HTMLDivElement>(null);

  const [hourDraft, setHourDraft] = React.useState<string | null>(null);
  const [minuteDraft, setMinuteDraft] = React.useState<string | null>(null);
  const [secondDraft, setSecondDraft] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!hourFocusedRef.current) setHourDraft(null);
  }, [currentDisplayHour]);

  React.useEffect(() => {
    if (!minuteFocusedRef.current) setMinuteDraft(null);
  }, [currentMinute]);

  React.useEffect(() => {
    if (!secondFocusedRef.current) setSecondDraft(null);
  }, [currentSecond]);

  // The first scroll (on open) is instant; later selection changes glide.
  const hasMountedRef = React.useRef(false);

  React.useEffect(() => {
    if (wheel) return;
    let behavior: ScrollBehavior | undefined;
    if (hasMountedRef.current) {
      const reduceMotion =
        motion === "none" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      behavior = reduceMotion ? "auto" : "smooth";
    }
    hasMountedRef.current = true;

    const scrollSelected = (container: HTMLDivElement | null) => {
      const selected = container?.querySelector<HTMLElement>('[data-selected="true"]');
      if (selected && typeof selected.scrollIntoView === "function") {
        selected.scrollIntoView(behavior ? { block: "nearest", behavior } : { block: "nearest" });
      }
    };
    scrollSelected(hourListRef.current);
    if (!hideMinutes) {
      scrollSelected(minuteListRef.current);
    }
    if (showSeconds) {
      scrollSelected(secondListRef.current);
    }
    // `motion` is read at scroll time only; changing it must not scroll.
  }, [currentDisplayHour, currentMinute, currentSecond, hideMinutes, showSeconds, wheel]);

  const hourOptions = React.useMemo(() => generateHourOptions(hourCycle), [hourCycle]);
  const minuteOptions = React.useMemo(() => generateMinuteOptions(minuteStep), [minuteStep]);
  const secondOptions = React.useMemo(() => generateSecondOptions(secondStep), [secondStep]);

  const meridiemCandidate = (target: Meridiem) => toggleMeridiem(value, target, preserveSeconds);
  const amDisabled = hourCycle === 12 && isOptionDisabled(meridiemCandidate("AM"));
  const pmDisabled = hourCycle === 12 && isOptionDisabled(meridiemCandidate("PM"));

  // Alternates so CSS restarts the shake on consecutive rejections.
  const [shakeTick, setShakeTick] = React.useState<0 | 1>();
  const shake = () => setShakeTick((previous) => (previous === 0 ? 1 : 0));

  // `reportClamp`: also shake when min/max replaces a typed or stepped value.
  const emitIfAllowed = (candidate: Date, reportClamp = false): Date | null => {
    const clamped = clampDateTime(candidate, minDate, maxDate, granularity);
    if (disabled || isTimeDisabled(clamped, constraints)) {
      shake();
      return null;
    }
    if (
      reportClamp &&
      clamped.getTime() !== normalizeToGranularity(candidate, granularity).getTime()
    ) {
      shake();
    }
    onChange(clamped);
    return clamped;
  };

  // A first digit that can still grow ("1" of "10") is not a finished entry.
  const isCompleteEntry = (raw: string, max: number) =>
    raw.trim().length >= 2 || Number(normalizeLocalizedDigits(raw)) * 10 > max;

  const handleHourInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setHourDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "hour", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(
        setHourInCycle(value, parsed, hourCycle, currentMeridiem, preserveSeconds),
        isCompleteEntry(raw, hourCycle === 24 ? 23 : 12)
      );
      if (raw.trim().length >= 2 && !hideMinutes) {
        minuteInputRef.current?.focus();
        minuteInputRef.current?.select();
      }
    }
  };

  const handleMinuteInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setMinuteDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "minute", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(setMinutesValue(value, parsed, preserveSeconds), isCompleteEntry(raw, 59));
      if (raw.trim().length >= 2 && showSeconds) {
        secondInputRef.current?.focus();
        secondInputRef.current?.select();
      }
    }
  };

  const handleSecondInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setSecondDraft(raw);
    const parsed = parseTimeSegmentInput(raw, "second", hourCycle);
    if (parsed !== null) {
      emitIfAllowed(setSecondsValue(value, parsed), isCompleteEntry(raw, 59));
    }
  };

  const handleMeridiemClick = (target: Meridiem) => {
    emitIfAllowed(meridiemCandidate(target));
  };

  const handleSegmentKeyDown = (
    segment: "hour" | "minute" | "second",
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    const step = segment === "second" ? secondStep : minuteStep;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const delta = event.key === "ArrowUp" ? 1 : -1;
      if (emitIfAllowed(stepTimeSegment(value, segment, delta, step, preserveSeconds), true)) {
        if (segment === "hour") setHourDraft(null);
        if (segment === "minute") setMinuteDraft(null);
        if (segment === "second") setSecondDraft(null);
      }
      return;
    }

    const input = event.currentTarget;
    const isAllSelected = input.selectionStart === 0 && input.selectionEnd === input.value.length;
    const atEnd = isAllSelected || input.selectionStart === input.value.length;
    const atStart = isAllSelected || input.selectionStart === 0;

    if (event.key === "ArrowRight" && atEnd) {
      if (segment === "hour" && !hideMinutes) {
        event.preventDefault();
        minuteInputRef.current?.focus();
        return;
      }
      if (segment === "minute" && showSeconds) {
        event.preventDefault();
        secondInputRef.current?.focus();
        return;
      }
    }

    if (event.key === "ArrowLeft" && atStart) {
      if (segment === "second") {
        event.preventDefault();
        minuteInputRef.current?.focus();
        return;
      }
      if (segment === "minute") {
        event.preventDefault();
        hourInputRef.current?.focus();
        return;
      }
    }

    if (hourCycle === 12) {
      if ((event.key === "a" || event.key === "A") && !amDisabled) {
        event.preventDefault();
        handleMeridiemClick("AM");
      } else if ((event.key === "p" || event.key === "P") && !pmDisabled) {
        event.preventDefault();
        handleMeridiemClick("PM");
      }
    }
  };

  const inputClass = cn(
    showSeconds ? styles.timeInputCompact : styles.timeInput,
    classNames?.timeInput
  );
  const visibleColumns =
    1 + Number(!hideMinutes) + Number(showSeconds) + Number(wheel && hourCycle === 12);
  const columnClassNames = [
    "",
    "grid grid-cols-1 gap-2",
    styles.timeColumnsWrapper,
    styles.timeColumnsWrapper3,
    "grid grid-cols-4 gap-1"
  ];

  return (
    <div
      data-slot="time-picker-panel"
      data-time-picker-style={wheel ? "wheel" : undefined}
      data-motion={motion}
      dir={resolvedDir}
      className={cn(
        showSeconds ? styles.timePanelRootWide : styles.timePanelRoot,
        motion ? dtpMotionClassMap[motion] : undefined,
        className
      )}
      style={style}
    >
      <div
        data-slot="time-picker-inputs"
        data-invalid-shake={shakeTick}
        className={styles.timeInputsSection}
      >
        <div dir="ltr" className={styles.timeInputsRow}>
          <div className={styles.timeSegmentGroup}>
            <span className={styles.timeSegmentLabel}>{hourLabel}</span>
            <Input
              ref={hourInputRef}
              disabled={disabled}
              aria-label={hourLabel}
              inputMode="numeric"
              maxLength={2}
              value={hourDraft ?? padTwoDigits(currentDisplayHour)}
              onFocus={() => {
                hourFocusedRef.current = true;
              }}
              onChange={handleHourInputChange}
              onBlur={() => {
                hourFocusedRef.current = false;
                setHourDraft(null);
              }}
              onKeyDown={(event) => handleSegmentKeyDown("hour", event)}
              className={inputClass}
            />
          </div>

          {!hideMinutes && (
            <>
              <span aria-hidden="true" className={styles.timeColon}>
                :
              </span>
              <div className={styles.timeSegmentGroup}>
                <span className={styles.timeSegmentLabel}>{minuteLabel}</span>
                <Input
                  ref={minuteInputRef}
                  disabled={disabled}
                  aria-label={minuteLabel}
                  inputMode="numeric"
                  maxLength={2}
                  value={minuteDraft ?? padTwoDigits(currentMinute)}
                  onFocus={() => {
                    minuteFocusedRef.current = true;
                  }}
                  onChange={handleMinuteInputChange}
                  onBlur={() => {
                    minuteFocusedRef.current = false;
                    setMinuteDraft(null);
                  }}
                  onKeyDown={(event) => handleSegmentKeyDown("minute", event)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {showSeconds && (
            <>
              <span aria-hidden="true" className={styles.timeColon}>
                :
              </span>
              <div className={styles.timeSegmentGroup}>
                <span className={styles.timeSegmentLabel}>{secondLabel}</span>
                <Input
                  ref={secondInputRef}
                  disabled={disabled}
                  aria-label={secondLabel}
                  inputMode="numeric"
                  maxLength={2}
                  value={secondDraft ?? padTwoDigits(currentSecond)}
                  onFocus={() => {
                    secondFocusedRef.current = true;
                  }}
                  onChange={handleSecondInputChange}
                  onBlur={() => {
                    secondFocusedRef.current = false;
                    setSecondDraft(null);
                  }}
                  onKeyDown={(event) => handleSegmentKeyDown("second", event)}
                  className={inputClass}
                />
              </div>
            </>
          )}
        </div>

        {hourCycle === 12 && !wheel && (
          <div
            role="group"
            data-slot="time-picker-meridiem"
            data-active-index={currentMeridiem === "PM" ? "1" : "0"}
            aria-label={meridiemLabel}
            className={cn(styles.meridiemGroup, classNames?.meridiemGroup)}
          >
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "AM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "AM"}
              disabled={amDisabled}
              onClick={() => handleMeridiemClick("AM")}
              className={cn(styles.meridiemItem, classNames?.meridiemButton)}
            >
              {amLabel}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={currentMeridiem === "PM" ? "default" : "ghost"}
              aria-pressed={currentMeridiem === "PM"}
              disabled={pmDisabled}
              onClick={() => handleMeridiemClick("PM")}
              className={cn(styles.meridiemItem, classNames?.meridiemButton)}
            >
              {pmLabel}
            </Button>
          </div>
        )}
      </div>

      <div data-slot="time-picker-columns" dir="ltr" className={columnClassNames[visibleColumns]}>
        <div className={styles.timeColumn}>
          <span className={styles.timeColumnHeader}>{hourLabel}</span>
          <TimeOptionColumn
            wheel={wheel}
            dir={resolvedDir}
            listRef={hourListRef}
            label={`${hourLabel} ${listSuffix}`}
            anchorIndex={closestOptionIndex(hourOptions, currentDisplayHour)}
          >
            {hourOptions.map((hour) => {
              const isSelected = hour === currentDisplayHour;
              const candidate = setHourInCycle(
                value,
                hour,
                hourCycle,
                currentMeridiem,
                preserveSeconds
              );
              return (
                <Button
                  key={hour}
                  className={cn(
                    styles.timeOptionButton,
                    wheel && "snap-center shrink-0",
                    classNames?.timeOption
                  )}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "ghost"}
                  disabled={isOptionDisabled(candidate)}
                  data-selected={isSelected ? "true" : "false"}
                  aria-pressed={isSelected}
                  aria-label={`${padTwoDigits(hour)}${wheel ? " " : ""}${hourLabel}`}
                  onClick={() => emitIfAllowed(candidate)}
                >
                  {padTwoDigits(hour)}
                </Button>
              );
            })}
          </TimeOptionColumn>
        </div>

        {!hideMinutes && (
          <div className={styles.timeColumn}>
            <span className={styles.timeColumnHeader}>{minuteLabel}</span>
            <TimeOptionColumn
              wheel={wheel}
              dir={resolvedDir}
              listRef={minuteListRef}
              label={`${minuteLabel} ${listSuffix}`}
              anchorIndex={closestOptionIndex(minuteOptions, currentMinute)}
            >
              {minuteOptions.map((minute) => {
                const isSelected = minute === currentMinute;
                const candidate = setMinutesValue(value, minute, preserveSeconds);
                return (
                  <Button
                    key={minute}
                    className={cn(
                      styles.timeOptionButton,
                      wheel && "snap-center shrink-0",
                      classNames?.timeOption
                    )}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "ghost"}
                    disabled={isOptionDisabled(candidate)}
                    data-selected={isSelected ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={`${padTwoDigits(minute)}${wheel ? " " : ""}${minuteLabel}`}
                    onClick={() => emitIfAllowed(candidate)}
                  >
                    {padTwoDigits(minute)}
                  </Button>
                );
              })}
            </TimeOptionColumn>
          </div>
        )}

        {showSeconds && (
          <div className={styles.timeColumn}>
            <span className={styles.timeColumnHeader}>{secondLabel}</span>
            <TimeOptionColumn
              wheel={wheel}
              dir={resolvedDir}
              listRef={secondListRef}
              label={`${secondLabel} ${listSuffix}`}
              anchorIndex={closestOptionIndex(secondOptions, currentSecond)}
            >
              {secondOptions.map((second) => {
                const isSelected = second === currentSecond;
                const candidate = setSecondsValue(value, second);
                return (
                  <Button
                    key={second}
                    className={cn(
                      styles.timeOptionButton,
                      wheel && "snap-center shrink-0",
                      classNames?.timeOption
                    )}
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "ghost"}
                    data-selected={isSelected ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={`${padTwoDigits(second)}${wheel ? " " : ""}${secondLabel}`}
                    disabled={isOptionDisabled(candidate)}
                    onClick={() => emitIfAllowed(candidate)}
                  >
                    {padTwoDigits(second)}
                  </Button>
                );
              })}
            </TimeOptionColumn>
          </div>
        )}
        {wheel && hourCycle === 12 && (
          <div className={styles.timeColumn}>
            <span className={cn(styles.timeColumnHeader, "truncate")}>{meridiemLabel}</span>
            <WheelColumn label={meridiemLabel} anchorIndex={currentMeridiem === "PM" ? 1 : 0}>
              {(["AM", "PM"] as const).map((target) => {
                const selected = target === currentMeridiem;
                return (
                  <Button
                    key={target}
                    type="button"
                    size="sm"
                    variant={selected ? "default" : "ghost"}
                    aria-pressed={selected}
                    data-selected={selected ? "true" : "false"}
                    disabled={target === "AM" ? amDisabled : pmDisabled}
                    onClick={() => handleMeridiemClick(target)}
                    className={cn(
                      styles.timeOptionButton,
                      "snap-center shrink-0 px-0.5 truncate",
                      classNames?.meridiemButton
                    )}
                  >
                    {target === "AM" ? amLabel : pmLabel}
                  </Button>
                );
              })}
            </WheelColumn>
          </div>
        )}
      </div>
    </div>
  );
}

function closestOptionIndex(options: number[], value: number) {
  return options.reduce(
    (closest, option, index) =>
      Math.abs(option - value) < Math.abs((options[closest] ?? value) - value) ? index : closest,
    0
  );
}

function TimeOptionColumn({
  wheel,
  dir,
  listRef,
  label,
  anchorIndex,
  children
}: {
  wheel: boolean;
  dir: TextDirection;
  listRef: React.Ref<HTMLDivElement>;
  label: string;
  anchorIndex: number;
  children: React.ReactNode;
}) {
  return wheel ? (
    <WheelColumn label={label} anchorIndex={anchorIndex}>
      {children}
    </WheelColumn>
  ) : (
    <ScrollArea data-slot="time-picker-scroll" dir={dir} className={styles.timeScrollArea}>
      <div
        data-slot="time-picker-list"
        ref={listRef}
        role="group"
        aria-label={label}
        className={styles.timeList}
      >
        {children}
      </div>
    </ScrollArea>
  );
}

function wheelDistance(column: HTMLDivElement, option: HTMLButtonElement) {
  const item = option.getBoundingClientRect();
  const center = column.getBoundingClientRect().top + column.clientTop + column.clientHeight / 2;
  return item.top + item.height / 2 - center;
}

function WheelColumn({
  anchorIndex,
  label,
  children
}: {
  anchorIndex: number;
  label: string;
  children: React.ReactNode;
}) {
  const columnRef = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const programmaticTop = React.useRef<number | undefined>(undefined);

  const center = (column: HTMLDivElement, option: HTMLButtonElement) => {
    clearTimeout(timer.current);
    // Scroll only this column. An instant update avoids a second selection during momentum.
    const target = column.scrollTop + wheelDistance(column, option);
    if (typeof column.scrollTo === "function") {
      try {
        column.scrollTo({ top: target, behavior: "instant" });
      } catch {
        column.scrollTop = target;
      }
    } else {
      column.scrollTop = target;
    }
    programmaticTop.current = column.scrollTop;
  };

  const optionCount = React.Children.count(children);
  const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
  useIsomorphicLayoutEffect(() => {
    const column = columnRef.current;
    const option = column?.querySelectorAll("button")[anchorIndex];
    if (column && option) center(column, option);
    return () => clearTimeout(timer.current);
  }, [anchorIndex, optionCount]);

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-1/2 z-10 h-8 -translate-y-1/2 rounded-sm border border-[var(--dtp-border,var(--border))] bg-[var(--dtp-accent,var(--primary))]/5"
      />
      <div
        data-slot="time-picker-wheel"
        ref={columnRef}
        role="group"
        aria-label={label}
        className={cn(
          styles.timeScrollArea,
          "flex flex-col snap-y snap-mandatory overflow-y-auto overscroll-y-contain"
        )}
        onScroll={(event) => {
          const column = event.currentTarget;
          clearTimeout(timer.current);
          if (
            programmaticTop.current !== undefined &&
            Math.abs(column.scrollTop - programmaticTop.current) <= 1.5
          )
            return;
          programmaticTop.current = undefined;
          timer.current = setTimeout(() => {
            let closest: HTMLButtonElement | undefined;
            let distance = Infinity;
            for (const option of column.querySelectorAll<HTMLButtonElement>(
              "button:not(:disabled)"
            )) {
              const offset = Math.abs(wheelDistance(column, option));
              if (offset < distance) {
                distance = offset;
                closest = option;
              }
            }
            if (!closest) return;
            if (closest.dataset.selected === "true") center(column, closest);
            else closest.click();
          }, 120);
        }}
        onClick={(event) => {
          const option = (event.target as HTMLElement).closest<HTMLButtonElement>(
            "button:not(:disabled)"
          );
          if (option) center(event.currentTarget, option);
        }}
        onKeyDown={(event) => {
          if (
            event.key !== "ArrowUp" &&
            event.key !== "ArrowDown" &&
            event.key !== "Home" &&
            event.key !== "End"
          )
            return;
          const options = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
          );
          const index = options.indexOf(event.target as HTMLButtonElement);
          if (index < 0) return;
          event.preventDefault();
          const next =
            event.key === "Home"
              ? options[0]
              : event.key === "End"
                ? options.at(-1)
                : options[index + (event.key === "ArrowDown" ? 1 : -1)];
          next?.focus({ preventScroll: true });
          next?.click();
        }}
      >
        {children}
      </div>
    </div>
  );
}
