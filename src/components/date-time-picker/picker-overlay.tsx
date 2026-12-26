import { XIcon } from "lucide-react";
import { Direction } from "radix-ui";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { TextDirection } from "@/lib/calendar-systems";
import { cn } from "@/lib/utils";
import {
  type DateTimePickerClassNames,
  type DateTimePickerDesignProps,
  resolveDesignClasses,
  resolveDesignDataAttrs,
  dateTimePickerStyles as styles
} from "./date-time-picker.styles";
import {
  type DateTimePickerMode,
  useOnPickerClose,
  useResolvedOverlayMode
} from "./picker-overlay-hooks";

export interface PickerOverlayLabels {
  clear?: string;
  dialogTitle?: string;
  dialogDescription?: string;
  close?: string;
}

export interface PickerOverlayProps extends DateTimePickerDesignProps, React.AriaAttributes {
  id?: string;
  name?: string;
  required?: boolean;
  mode?: DateTimePickerMode;
  desktopModeMediaQuery?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onBlur?: React.FocusEventHandler<HTMLButtonElement>;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  style?: React.CSSProperties;
  className?: string;
  classNames?: DateTimePickerClassNames;
}

export function usePickerOverlay({
  mode = "popover",
  desktopModeMediaQuery,
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  disabled,
  readOnly
}: PickerOverlayProps) {
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const isOpen = open ?? localOpen;
  const resolvedMode = useResolvedOverlayMode(mode, desktopModeMediaQuery, isOpen);
  useOnPickerClose(isOpen, onClose);

  const setOpen = (next: boolean) => {
    if (next && (disabled || readOnly)) return;
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };

  return { isOpen, resolvedMode, setOpen };
}

interface OverlayProps {
  options: PickerOverlayProps;
  overlay: ReturnType<typeof usePickerOverlay>;
  triggerRef: React.ForwardedRef<HTMLButtonElement>;
  dir: TextDirection;
  summary: string;
  formValues: Date[];
  icon: React.ReactNode;
  onClear?: () => void;
  onFormReset?: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  labels: Required<PickerOverlayLabels>;
  children: React.ReactNode;
}

export function PickerOverlay({
  options,
  overlay,
  triggerRef,
  dir,
  summary,
  formValues,
  icon,
  onClear,
  onFormReset,
  onEscapeKeyDown,
  labels,
  children
}: OverlayProps) {
  const { id, name, required, disabled, readOnly, onBlur, style, className, classNames } = options;
  const hasValue = formValues.length > 0;
  const clear = hasValue && !disabled && !readOnly ? onClear : undefined;
  const trigger = React.useRef<HTMLButtonElement>(null);
  React.useImperativeHandle(triggerRef, () => trigger.current!);
  const [validationMessage, setValidationMessage] = React.useState("");
  const errorId = React.useId();
  const showError = Boolean(validationMessage && required && !hasValue && !disabled);
  const aria = Object.fromEntries(
    Object.entries(options).filter(([key]) => key.startsWith("aria-"))
  ) as React.AriaAttributes;

  React.useEffect(() => {
    if (hasValue || !required || disabled) setValidationMessage("");
  }, [hasValue, required, disabled]);

  const onFormResetRef = React.useRef(onFormReset);
  onFormResetRef.current = onFormReset;

  React.useEffect(() => {
    const form = trigger.current?.form ?? trigger.current?.closest("form");
    if (!form) return;
    const handleReset = () => {
      onFormResetRef.current?.();
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  const designAttrs = resolveDesignDataAttrs(options);
  const designClasses = resolveDesignClasses(options);
  const renderTrigger = (Trigger: typeof PopoverTrigger) => (
    <div
      data-slot="date-time-picker"
      dir={dir}
      {...designAttrs}
      style={style}
      className={cn(
        styles.triggerWrapper,
        showError && "flex-wrap",
        designClasses,
        classNames?.root,
        className
      )}
    >
      <Trigger asChild>
        <Button
          {...aria}
          {...designAttrs}
          ref={trigger}
          id={id}
          type="button"
          variant="outline"
          dir={dir}
          disabled={disabled}
          aria-disabled={readOnly || aria["aria-disabled"]}
          aria-invalid={showError || aria["aria-invalid"]}
          aria-describedby={
            [aria["aria-describedby"], showError ? errorId : undefined].filter(Boolean).join(" ") ||
            undefined
          }
          onBlur={onBlur}
          onKeyDown={(event) => {
            if (clear && (event.key === "Backspace" || event.key === "Delete")) {
              event.preventDefault();
              clear();
            }
          }}
          data-slot="date-time-picker-trigger"
          data-placeholder={hasValue ? undefined : "true"}
          className={cn(
            styles.triggerButton,
            !hasValue && styles.triggerPlaceholder,
            classNames?.trigger
          )}
        >
          <span
            aria-hidden="true"
            className={cn("shrink-0 text-muted-foreground", classNames?.triggerIcon)}
          >
            {icon}
          </span>
          <span className="truncate">{summary}</span>
        </Button>
      </Trigger>
      {name &&
        formValues.map((date) => (
          <input
            key={date.getTime()}
            type="hidden"
            name={name}
            value={date.toISOString()}
            disabled={disabled}
          />
        ))}
      {required && (
        <input
          type="text"
          className="sr-only pointer-events-none"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          required
          value={hasValue ? "1" : ""}
          onChange={() => {}}
          onInvalid={(event) => {
            event.preventDefault();
            setValidationMessage(event.currentTarget.validationMessage);
            const input = event.currentTarget;
            const firstInvalid = input.form
              ? Array.from(input.form.elements).find(
                  (el) =>
                    "validity" in el &&
                    !(el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).validity
                      .valid
                )
              : input;
            if (!input.form || firstInvalid === input) {
              trigger.current?.focus();
            }
          }}
        />
      )}
      {showError && (
        <span id={errorId} role="alert" className="basis-full text-sm text-destructive">
          {validationMessage}
        </span>
      )}
      {clear && (
        <button
          type="button"
          data-slot="date-time-picker-clear"
          aria-label={labels.clear}
          onClick={clear}
          className={cn(styles.clearButton, classNames?.clearButton)}
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );

  const content = (
    <div data-slot="date-time-picker-content" className="contents">
      {children}
    </div>
  );

  return (
    <Direction.DirectionProvider dir={dir}>
      {overlay.resolvedMode === "dialog" ? (
        <Dialog open={overlay.isOpen} onOpenChange={overlay.setOpen}>
          {renderTrigger(DialogTrigger)}
          <DialogContent
            {...designAttrs}
            dir={dir}
            style={style}
            onEscapeKeyDown={onEscapeKeyDown}
            closeLabel={labels.close}
            className={cn(styles.dialogContent, designClasses, classNames?.content)}
          >
            <DialogTitle className="sr-only">{labels.dialogTitle}</DialogTitle>
            <DialogDescription className="sr-only">{labels.dialogDescription}</DialogDescription>
            {content}
          </DialogContent>
        </Dialog>
      ) : (
        <Popover open={overlay.isOpen} onOpenChange={overlay.setOpen}>
          {renderTrigger(PopoverTrigger)}
          <PopoverContent
            {...designAttrs}
            dir={dir}
            style={style}
            onEscapeKeyDown={onEscapeKeyDown}
            aria-label={labels.dialogTitle}
            className={cn(styles.popoverContent, designClasses, classNames?.content)}
          >
            {content}
          </PopoverContent>
        </Popover>
      )}
    </Direction.DirectionProvider>
  );
}
