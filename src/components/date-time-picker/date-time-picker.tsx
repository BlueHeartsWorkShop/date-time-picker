import type { Locale } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarClockIcon, XIcon } from "lucide-react";
import { Direction } from "radix-ui";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { keepOverlayOpenForQuickJump } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  type CalendarNumerals,
  type CalendarSystem,
  type DateSegmentOrder,
  getLocaleDirection,
  type TextDirection
} from "@/lib/calendar-systems";
import {
  clampDateTime,
  type DateTimeGranularity,
  formatDateTimeDisplay,
  type HourCycle,
  isDateTimeDisabled,
  isValidDate
} from "@/lib/date-time";
import { cn } from "@/lib/utils";
import {
  type DateTimePickerSpec,
  resolveDateTimePickerSpec
} from "../../../packages/core/src/spec/index.js";
import { DateTimeField } from "./date-time-field";
import {
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps,
  resolveDefaultLabels,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  dateTimePickerStyles as styles
} from "./date-time-picker.styles";
import {
  type DateTimePickerComponents,
  DateTimePickerPanel,
  type DateTimePickerPanelLabels,
  type DateTimePickerPreset
} from "./date-time-picker-panel";
import {
  type DateTimePickerMode,
  DEFAULT_DESKTOP_MEDIA_QUERY,
  useOnPickerClose,
  useResolvedOverlayMode
} from "./picker-overlay-hooks";
import type { TimePickerStyle } from "./time-picker-panel";

export {
  type DateTimePickerMode,
  useOnPickerClose,
  useResolvedOverlayMode
} from "./picker-overlay-hooks";

const getCurrentDate = () => new Date();

export interface DateTimePickerLabels extends DateTimePickerPanelLabels {
  clear?: string;
  openPicker?: string;
  dialogTitle?: string;
  dialogDescription?: string;
  close?: string;
  year?: string;
  month?: string;
  day?: string;
}

export interface DateTimePickerProps extends DateTimePickerDesignProps {
  /** Declarative YAML string or spec object (zero extra deps). Explicit props override spec fields. */
  spec?: string | DateTimePickerSpec;
  id?: string;
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  mode?: DateTimePickerMode;
  desktopModeMediaQuery?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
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
  dateOrder?: DateSegmentOrder | "auto";
  displayFormat?: string;
  timeZone?: string;
  showTimeZone?: boolean;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  editableTrigger?: boolean;
  hideTrigger?: boolean;
  needConfirm?: boolean;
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
  labels?: DateTimePickerLabels;
  nowProvider?: () => Date;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export function DateTimePicker({
  spec,
  id,
  name,
  required,
  readOnly = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  value,
  defaultValue = null,
  onChange,
  mode,
  desktopModeMediaQuery = DEFAULT_DESKTOP_MEDIA_QUERY,
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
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
  dateOrder,
  displayFormat,
  timeZone,
  showTimeZone = false,
  placeholder,
  disabled = false,
  clearable = false,
  editableTrigger = false,
  hideTrigger = false,
  needConfirm,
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
  presetLayout,
  components,
  labels,
  nowProvider = getCurrentDate,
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
}: DateTimePickerProps) {
  const defaults = resolveDefaultLabels(locale);
  const resolvedSpec = React.useMemo(
    () => (spec !== undefined ? resolveDateTimePickerSpec(spec, nowProvider()) : undefined),
    [spec, nowProvider]
  );
  const effectiveMode = mode ?? resolvedSpec?.mode ?? "popover";
  const effectiveLabels =
    resolvedSpec?.labels || labels
      ? ({ ...resolvedSpec?.labels, ...labels } as DateTimePickerLabels)
      : undefined;
  const effectivePresets =
    presets ??
    (resolvedSpec && resolvedSpec.presets.length > 0
      ? resolvedSpec.presets.map(({ label, getValue }) => ({ label, value: getValue }))
      : undefined);
  const resolvedDir = dir ?? getLocaleDirection(locale);
  const resolvedPlaceholder = placeholder ?? defaults.placeholder;
  const resolvedGranularity: DateTimeGranularity = showSeconds ? "second" : granularity;
  const needsPanelConfirmation = needConfirm ?? true;
  const isLocked = disabled || readOnly;
  const designProps: DateTimePickerDesignProps = {
    theme: theme ?? resolvedSpec?.design?.theme,
    density: density ?? resolvedSpec?.design?.density,
    variant: variant ?? resolvedSpec?.design?.variant,
    headerVariant: headerVariant ?? resolvedSpec?.design?.headerVariant,
    dayShape: dayShape ?? resolvedSpec?.design?.dayShape,
    size: size ?? resolvedSpec?.design?.size,
    radius: radius ?? resolvedSpec?.design?.radius,
    orientation: orientation ?? resolvedSpec?.design?.orientation,
    motion: motion ?? resolvedSpec?.design?.motion
  };
  const designClasses = resolveDesignClasses(designProps);
  const designAttrs = resolveDesignDataAttrs(designProps);

  const isValueControlled = value !== undefined;
  const safeDefaultValue = isValidDate(defaultValue) ? defaultValue : null;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<Date | null>(safeDefaultValue);
  const rawCurrentValue = isValueControlled ? value : uncontrolledValue;
  const currentValue = isValidDate(rawCurrentValue) ? rawCurrentValue : null;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const defaultValueTime = safeDefaultValue?.getTime() ?? null;

  React.useEffect(() => {
    if (isValueControlled) return;
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const handleReset = () => {
      setUncontrolledValue(defaultValueTime === null ? null : new Date(defaultValueTime));
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [isValueControlled, defaultValueTime]);

  const isOpenControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(defaultOpen);
  const isOpen = isOpenControlled ? open : uncontrolledOpen;
  const resolvedMode = useResolvedOverlayMode(effectiveMode, desktopModeMediaQuery, isOpen);
  useOnPickerClose(isOpen, onClose);

  const setOpenState = (nextOpen: boolean) => {
    if (isLocked && nextOpen) {
      return;
    }
    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const commitValue = (nextValue: Date | null) => {
    if (isLocked) return;
    const safeNext = isValidDate(nextValue) ? nextValue : null;
    if (!isValueControlled) {
      setUncontrolledValue(safeNext);
    }
    onChange?.(safeNext);
  };

  const handleConfirm = (confirmed: Date) => {
    if (isLocked) return;
    commitValue(confirmed);
    setOpenState(false);
  };

  const handleCancel = () => {
    setOpenState(false);
  };

  const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    commitValue(null);
  };

  const panelValue = React.useMemo(
    () => currentValue ?? clampDateTime(nowProvider(), minDate, maxDate, resolvedGranularity),
    [currentValue, nowProvider, minDate, maxDate, resolvedGranularity]
  );

  const formattedTriggerText = currentValue
    ? formatDateTimeDisplay(currentValue, {
        locale,
        formatStr: displayFormat,
        hourCycle,
        granularity: resolvedGranularity,
        timeZone,
        showTimeZone,
        calendar,
        numerals
      })
    : resolvedPlaceholder;

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (
      clearable &&
      currentValue &&
      !disabled &&
      !readOnly &&
      (event.key === "Backspace" || event.key === "Delete")
    ) {
      event.preventDefault();
      commitValue(null);
    }
  };

  const TriggerIcon = components?.TriggerIcon ?? CalendarClockIcon;
  const ClearIcon = components?.ClearIcon ?? XIcon;

  const triggerButton = (
    <Button
      id={id}
      type="button"
      variant="outline"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-readonly={readOnly || undefined}
      onKeyDown={handleTriggerKeyDown}
      data-slot="date-time-picker-trigger"
      data-placeholder={!currentValue ? "true" : undefined}
      className={cn(
        styles.triggerButton,
        !currentValue && styles.triggerPlaceholder,
        classNames?.trigger
      )}
    >
      <TriggerIcon
        className={cn(
          "size-4 shrink-0 text-[var(--dtp-muted-fg,var(--muted-foreground))]",
          classNames?.triggerIcon
        )}
      />
      <span className="truncate">{formattedTriggerText}</span>
    </Button>
  );

  const openIconButton = (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      disabled={disabled}
      aria-label={effectiveLabels?.openPicker ?? defaults.openPicker}
      data-slot="date-time-picker-trigger"
      className="size-7 shrink-0"
    >
      <TriggerIcon
        className={cn(
          "size-4 text-[var(--dtp-muted-fg,var(--muted-foreground))]",
          classNames?.triggerIcon
        )}
      />
    </Button>
  );

  const formInput =
    name || required ? (
      <input
        type="text"
        className="sr-only pointer-events-none"
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        disabled={disabled}
        name={name}
        value={currentValue ? currentValue.toISOString() : ""}
        required={required}
      />
    ) : null;

  const panelElement = (
    <DateTimePickerPanel
      value={panelValue}
      onChange={!needsPanelConfirmation ? commitValue : undefined}
      needConfirm={needsPanelConfirmation}
      disabled={isLocked}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      hourCycle={hourCycle}
      timePickerStyle={timePickerStyle}
      minuteStep={minuteStep}
      granularity={resolvedGranularity}
      showSeconds={showSeconds}
      secondStep={secondStep}
      locale={locale}
      dir={resolvedDir}
      calendar={calendar}
      numerals={numerals}
      showWeekNumber={showWeekNumber}
      ISOWeek={ISOWeek}
      weekendDays={weekendDays}
      displayFormat={displayFormat}
      timeZone={timeZone}
      showTimeZone={showTimeZone}
      minDate={minDate}
      maxDate={maxDate}
      disablePast={disablePast}
      disableFuture={disableFuture}
      weekStartsOn={weekStartsOn}
      numberOfMonths={numberOfMonths}
      quickJump={quickJump}
      disabledDate={disabledDate}
      disabledTime={disabledTime}
      presets={effectivePresets}
      presetLayout={presetLayout}
      showActions={needsPanelConfirmation}
      components={components}
      labels={effectiveLabels}
      nowProvider={nowProvider}
      headerVariant={designProps.headerVariant}
      dayShape={designProps.dayShape}
      orientation={designProps.orientation}
      motion={designProps.motion}
      classNames={classNames}
    />
  );

  const showClearButton = clearable && Boolean(currentValue) && !disabled && !readOnly;

  const renderTriggerArea = (Trigger: typeof PopoverTrigger) => {
    if (hideTrigger) {
      return formInput;
    }

    if (editableTrigger) {
      return (
        <div
          ref={rootRef}
          data-slot="date-time-picker"
          dir={resolvedDir}
          {...designAttrs}
          style={style}
          className={cn(
            styles.editableTriggerWrapper,
            "w-fit",
            designClasses,
            classNames?.root,
            className
          )}
        >
          <DateTimeField
            id={id}
            value={currentValue}
            onChange={commitValue}
            isCandidateDisabled={(candidate) =>
              isDateTimeDisabled(candidate, {
                minDate,
                maxDate,
                disablePast,
                disableFuture,
                disabledDate,
                disabledTime,
                timeZone,
                granularity: resolvedGranularity,
                now: nowProvider()
              })
            }
            hourCycle={hourCycle}
            minuteStep={minuteStep}
            secondStep={secondStep}
            granularity={resolvedGranularity}
            showSeconds={showSeconds}
            locale={locale}
            dir={resolvedDir}
            dateOrder={dateOrder}
            calendar={calendar}
            labels={effectiveLabels}
            timeZone={timeZone}
            showTimeZone={showTimeZone}
            disabled={disabled}
            readOnly={readOnly || needConfirm === true}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            nowProvider={nowProvider}
            className="border-0 bg-transparent px-1 py-0 shadow-none focus-within:ring-0"
          />
          {formInput}
          {showClearButton && (
            <button
              type="button"
              data-slot="date-time-picker-clear"
              aria-label={effectiveLabels?.clear ?? defaults.clear}
              onClick={handleClear}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-[var(--dtp-muted-fg,var(--muted-foreground))] hover:bg-[var(--dtp-hover-bg,var(--accent))]"
            >
              <ClearIcon className="size-3.5" />
            </button>
          )}
          <Trigger asChild>{openIconButton}</Trigger>
        </div>
      );
    }

    return (
      <div
        ref={rootRef}
        data-slot="date-time-picker"
        dir={resolvedDir}
        {...designAttrs}
        style={style}
        className={cn(styles.triggerWrapper, designClasses, classNames?.root, className)}
      >
        <Trigger asChild>{triggerButton}</Trigger>
        {formInput}
        {showClearButton && (
          <button
            type="button"
            data-slot="date-time-picker-clear"
            aria-label={effectiveLabels?.clear ?? defaults.clear}
            onClick={handleClear}
            className={cn(styles.clearButton, classNames?.clearButton)}
          >
            <ClearIcon className="size-3.5" />
          </button>
        )}
      </div>
    );
  };

  if (resolvedMode === "dialog") {
    return (
      <Direction.DirectionProvider dir={resolvedDir}>
        <Dialog open={isOpen} onOpenChange={setOpenState}>
          {renderTriggerArea(DialogTrigger)}
          <DialogContent
            onEscapeKeyDown={quickJump ? keepOverlayOpenForQuickJump : undefined}
            dir={resolvedDir}
            showCloseButton={false}
            closeLabel={effectiveLabels?.close ?? defaults.close}
            {...designAttrs}
            style={style}
            className={cn(styles.dialogContent, designClasses, classNames?.content)}
          >
            <DialogTitle className="sr-only">
              {effectiveLabels?.dialogTitle ?? defaults.dialogTitle}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {effectiveLabels?.dialogDescription ?? defaults.dialogDescription}
            </DialogDescription>
            <div data-slot="date-time-picker-content" className="contents">
              {panelElement}
            </div>
          </DialogContent>
        </Dialog>
      </Direction.DirectionProvider>
    );
  }

  return (
    <Direction.DirectionProvider dir={resolvedDir}>
      <Popover open={isOpen} onOpenChange={setOpenState}>
        {renderTriggerArea(PopoverTrigger)}
        <PopoverContent
          onEscapeKeyDown={quickJump ? keepOverlayOpenForQuickJump : undefined}
          dir={resolvedDir}
          aria-label={effectiveLabels?.dialogTitle ?? defaults.dialogTitle}
          {...designAttrs}
          style={style}
          className={cn(styles.popoverContent, designClasses, classNames?.content)}
        >
          <div data-slot="date-time-picker-content" className="contents">
            {panelElement}
          </div>
        </PopoverContent>
      </Popover>
    </Direction.DirectionProvider>
  );
}
