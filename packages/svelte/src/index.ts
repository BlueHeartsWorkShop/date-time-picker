import {
  DateTimeController,
  type DateTimeControllerOptions,
  type DateTimeControllerState,
  fromZonedWallDate,
  type Meridiem,
  normalizeToGranularity,
  parseDateTimeInput,
  toDateTimeInputValue,
  toZonedWallDate
} from "@blueheartsworkshop/date-time-core";

export interface DateTimePickerStore {
  /** Svelte store contract: emits the current state immediately, then every change. */
  subscribe(run: (state: DateTimeControllerState) => void): () => void;
  readonly controller: DateTimeController;
  setOptions(options: Partial<DateTimeControllerOptions>): void;
  setValue(value: Date | null): void;
  selectDate(day: Date): boolean;
  setHour(hour: number, meridiem?: Meridiem): boolean;
  setMinute(minute: number): boolean;
  setSecond(second: number): boolean;
  toggleMeridiem(target?: Meridiem): boolean;
  setMonth(date: Date): void;
  stepMonth(delta: number): void;
  clear(): void;
  confirm(): void;
  reset(): void;
}

export function createDateTimePickerStore(
  options: DateTimeControllerOptions = {}
): DateTimePickerStore {
  const controller = new DateTimeController(options);
  return {
    controller,
    subscribe(run) {
      const unsubscribe = controller.subscribe(run);
      run(controller.getState());
      return unsubscribe;
    },
    setOptions: (next) => controller.setOptions(next),
    setValue: (value) => controller.setValue(value),
    selectDate: (day) => controller.selectDate(day),
    setHour: (hour, meridiem) => controller.setHour(hour, meridiem),
    setMinute: (minute) => controller.setMinute(minute),
    setSecond: (second) => controller.setSecond(second),
    toggleMeridiem: (target) => controller.toggleMeridiem(target),
    setMonth: (date) => controller.setMonth(date),
    stepMonth: (delta) => controller.stepMonth(delta),
    clear: () => controller.clear(),
    confirm: () => controller.confirm(),
    reset: () => controller.reset()
  };
}

export interface DateTimePickerActionParams extends DateTimeControllerOptions {
  /** Share state with a store; other options are then applied to that store. */
  store?: DateTimePickerStore;
}

export interface DateTimePickerActionReturn {
  update(params?: DateTimePickerActionParams): void;
  destroy(): void;
}

/**
 * `use:dateTimePicker`. An `<input>` shows and edits the value (`datetime-local`, `date`,
 * or text as `YYYY-MM-DD HH:mm`). Any other element gets the value in `data-value`.
 * Both dispatch `dtp-change` with `{ value, iso }` when the value changes other than
 * through the action's own `value` parameter.
 */
export function dateTimePicker(
  node: HTMLElement,
  params: DateTimePickerActionParams = {}
): DateTimePickerActionReturn {
  const input = node.tagName === "INPUT" ? (node as HTMLInputElement) : null;
  let current = params;
  let store: DateTimePickerStore;
  let unsubscribe: () => void;
  let last: number | undefined;
  // Host updates through `value` must not echo back as changes.
  let silent = false;

  const write = () => {
    const { value } = store.controller.getState();
    if (!input) {
      node.dataset.value = value ? value.toISOString() : "";
      return;
    }
    const { timeZone, granularity } = store.controller.getOptions();
    const text = toDateTimeInputValue(value, timeZone, granularity === "second");
    if (input.type === "datetime-local") input.value = text;
    else if (input.type === "date") input.value = text.slice(0, 10);
    else input.value = text.replace("T", " ");
  };

  const emit = () => {
    const { value } = store.controller.getState();
    if (value?.getTime() === last) return;
    last = value?.getTime();
    if (silent) return;
    current.onChange?.(value);
    node.dispatchEvent(
      new CustomEvent("dtp-change", {
        bubbles: true,
        detail: { value, iso: value ? value.toISOString() : null }
      })
    );
  };

  const onInput = () => {
    if (!input) return;
    const { controller } = store;
    const { disabled, timeZone, granularity } = controller.getOptions();
    const { value } = controller.getState();
    if (!disabled && input.value.trim() === "") {
      controller.setValue(null);
    } else if (!disabled) {
      // A date input has no clock, so keep the current one.
      const time = toDateTimeInputValue(value, timeZone, true).slice(10) || "T00:00";
      const text = input.type === "date" ? `${input.value}${time}` : input.value;
      const parsed = parseDateTimeInput(text, timeZone, value);
      if (parsed) {
        const normalized = timeZone
          ? fromZonedWallDate(
              normalizeToGranularity(toZonedWallDate(parsed, timeZone), granularity),
              timeZone,
              parsed
            )
          : normalizeToGranularity(parsed, granularity);
        if (!controller.isTimeDisabled(normalized)) controller.setValue(normalized);
      }
    }
    write();
  };

  const connect = () => {
    const { store: shared, value, onChange: _onChange, ...options } = current;
    store = shared ?? createDateTimePickerStore({ ...options, value });
    if (shared) {
      shared.setOptions(options);
      if (value !== undefined) shared.setValue(value);
    }
    last = store.controller.getState().value?.getTime();
    unsubscribe = store.subscribe(() => {
      write();
      emit();
    });
  };

  connect();
  input?.addEventListener("change", onInput);

  return {
    update(next = {}) {
      const sharedChanged = next.store !== current.store;
      current = next;
      if (sharedChanged) {
        unsubscribe();
        connect();
        return;
      }
      const { store: _store, value, onChange: _onChange, ...options } = next;
      silent = true;
      try {
        store.setOptions(options);
        if (value !== undefined) store.setValue(value);
      } finally {
        silent = false;
      }
    },
    destroy() {
      unsubscribe();
      input?.removeEventListener("change", onInput);
    }
  };
}
