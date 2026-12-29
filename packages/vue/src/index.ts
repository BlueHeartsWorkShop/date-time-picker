import {
  type CalendarNumerals,
  type CalendarSystem,
  DateTimeController,
  type DateTimeControllerOptions,
  type DateTimeControllerState,
  type DateTimeGranularity,
  type DateTimePickerSpec,
  generateHourOptions,
  generateMinuteOptions,
  getDisplayHour,
  getMeridiem,
  type HourCycle,
  type LocaleInput,
  type Meridiem,
  padTwoDigits,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-core";
import {
  computed,
  defineComponent,
  getCurrentScope,
  h,
  onScopeDispose,
  type PropType,
  shallowRef,
  type VNode,
  watch
} from "vue";

/**
 * Headless composable. Pass a getter to keep options reactive; a `value` key in them is
 * treated as controlled.
 */
export function useDateTimePicker(
  options: DateTimeControllerOptions | (() => DateTimeControllerOptions) = {}
) {
  const resolveOptions = (): DateTimeControllerOptions =>
    typeof options === "function" ? options() : options;
  const initial = resolveOptions();
  // Re-sync a controlled value only when the host actually changes it.
  let hostValue = initial.value?.getTime();
  const controller = new DateTimeController({
    ...initial,
    onChange: (value) => {
      hostValue = value?.getTime();
      resolveOptions().onChange?.(value);
    }
  });
  const state = shallowRef<DateTimeControllerState>(controller.getState());
  // Options are not part of the state, so views depend on this counter too.
  const version = shallowRef(0);
  let revision = 0;
  const unsubscribe = controller.subscribe((next) => {
    state.value = next;
    version.value = ++revision;
  });

  const stopWatch = watch(
    () => ({ ...resolveOptions() }),
    (next) => {
      const { value, onChange: _onChange, ...rest } = next;
      controller.setOptions(rest);
      if ("value" in next && !Object.is(value?.getTime(), hostValue)) {
        hostValue = value?.getTime();
        controller.setValue(value ?? null);
      }
    },
    { flush: "sync" }
  );

  const dispose = () => {
    stopWatch();
    unsubscribe();
  };

  if (getCurrentScope()) onScopeDispose(dispose);

  const track = <T>(read: () => T) =>
    computed(() => {
      void version.value;
      return read();
    });

  return {
    controller,
    state,
    value: computed(() => state.value.value),
    formatted: track(() => controller.formatValue()),
    grid: track(() => controller.getCalendarGrid()),
    setValue: (value: Date | null) => controller.setValue(value),
    selectDate: (day: Date) => controller.selectDate(day),
    setHour: (hour: number, meridiem?: Meridiem) => controller.setHour(hour, meridiem),
    setMinute: (minute: number) => controller.setMinute(minute),
    setSecond: (second: number) => controller.setSecond(second),
    toggleMeridiem: (target?: Meridiem) => controller.toggleMeridiem(target),
    setMonth: (date: Date) => controller.setMonth(date),
    stepMonth: (delta: number) => controller.stepMonth(delta),
    clear: () => controller.clear(),
    confirm: () => controller.confirm(),
    reset: () => controller.reset(),
    dispose
  };
}

const pickerProps = {
  modelValue: { type: null as unknown as PropType<Date | null>, default: null },
  spec: { type: [String, Object] as PropType<string | DateTimePickerSpec> },
  locale: { type: [String, Object] as PropType<LocaleInput> },
  calendar: { type: String as PropType<CalendarSystem> },
  numerals: { type: String as PropType<CalendarNumerals> },
  hourCycle: { type: Number as PropType<HourCycle> },
  timeZone: { type: String },
  granularity: { type: String as PropType<DateTimeGranularity> },
  minuteStep: { type: Number },
  secondStep: { type: Number },
  minDate: { type: Date },
  maxDate: { type: Date },
  disablePast: { type: Boolean },
  disableFuture: { type: Boolean },
  disabledDate: { type: Function as PropType<(day: Date) => boolean> },
  disabledTime: { type: Function as PropType<(date: Date) => boolean> },
  disabled: { type: Boolean }
};

function createPicker(name: string, withCalendar: boolean) {
  return defineComponent({
    name,
    props: pickerProps,
    emits: {
      "update:modelValue": (_value: Date | null) => true,
      change: (_value: Date | null) => true
    },
    setup(props, { emit }) {
      const onChange = (value: Date | null) => {
        emit("update:modelValue", value);
        emit("change", value);
      };
      const resolvedSpec = computed(() =>
        props.spec !== undefined ? resolveDateTimePickerSpec(props.spec) : undefined
      );
      const specAttrs = computed(() => {
        const current = resolvedSpec.value;
        if (!current) return {};
        const attrs: Record<string, string | undefined> = {};
        if (current.mode) attrs["data-dtp-mode"] = current.mode;
        if (current.design) {
          for (const [key, value] of Object.entries(current.design)) {
            if (value !== undefined) {
              const kebab = key.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
              attrs[`data-dtp-${kebab}`] = value;
            }
          }
        }
        return attrs;
      });
      const picker = useDateTimePicker(() => {
        const { modelValue, spec: _spec, ...rest } = props;
        const defined: Partial<DateTimeControllerOptions> = {};
        for (const [key, val] of Object.entries(rest)) {
          if (val !== undefined) (defined as Record<string, unknown>)[key] = val;
        }
        return { ...defined, value: modelValue, onChange };
      });
      const { controller } = picker;

      const button = (
        label: string,
        text: string,
        onClick: () => void,
        extra: Record<string, unknown> = {}
      ) =>
        h(
          "button",
          { type: "button", "aria-label": label, disabled: props.disabled, onClick, ...extra },
          text
        );

      const renderCalendar = (): VNode[] => {
        const grid = picker.grid.value;
        return [
          h("div", { "data-dtp-part": "header" }, [
            button("Previous month", "‹", () => controller.stepMonth(-1)),
            h("span", { "data-dtp-part": "caption", "aria-live": "polite" }, grid.caption),
            button("Next month", "›", () => controller.stepMonth(1))
          ]),
          h("table", { "data-dtp-part": "grid", "aria-label": grid.caption }, [
            h("thead", [
              h(
                "tr",
                grid.weekdays.map((weekday) => h("th", { scope: "col" }, weekday))
              )
            ]),
            h(
              "tbody",
              grid.weeks.map((week) =>
                h(
                  "tr",
                  week.map((day) =>
                    h("td", { key: day.date.getTime() }, [
                      day.inMonth
                        ? button(day.ariaLabel, day.label, () => controller.selectDate(day.date), {
                            disabled: day.disabled,
                            "aria-pressed": String(day.selected),
                            "aria-current": day.today ? "date" : undefined,
                            "data-weekend": day.weekend ? "" : undefined
                          })
                        : null
                    ])
                  )
                )
              )
            )
          ])
        ];
      };

      const select = (
        label: string,
        options: [string, string][],
        read: () => string,
        onPick: (value: string) => void
      ) => {
        const selected = read();
        return h(
          "select",
          {
            "aria-label": label,
            disabled: props.disabled,
            value: selected,
            onChange: (event: Event) => {
              const target = event.target as HTMLSelectElement;
              if (target.value !== "") onPick(target.value);
              // A rejected time leaves the state untouched, so restore the control.
              target.value = read();
            }
          },
          [
            selected === "" ? h("option", { value: "" }, "--") : null,
            ...options.map(([value, text]) =>
              h("option", { value, selected: value === selected }, text)
            )
          ]
        );
      };

      /** Current clock field as select text, or `""` without a value. */
      const field = (read: (wall: Date) => number | string) => () =>
        controller.getState().draft === null ? "" : String(read(controller.getWallTime()));

      const clock = (
        label: string,
        values: number[],
        read: (wall: Date) => number,
        onPick: (value: number) => void
      ) => {
        const current = read(controller.getWallTime());
        const all = values.includes(current) ? values : [...values, current].sort((a, b) => a - b);
        return select(
          label,
          all.map((value) => [String(value), padTwoDigits(value)]),
          field(read),
          (value) => onPick(Number(value))
        );
      };

      const renderTime = () => {
        const hourCycle = props.hourCycle ?? 12;
        return h("div", { "data-dtp-part": "time", dir: "ltr" }, [
          clock(
            "Hour",
            generateHourOptions(hourCycle),
            (wall) => getDisplayHour(wall, hourCycle),
            (value) => controller.setHour(value)
          ),
          clock(
            "Minute",
            generateMinuteOptions(props.minuteStep),
            (wall) => wall.getMinutes(),
            (value) => controller.setMinute(value)
          ),
          props.granularity === "second"
            ? clock(
                "Second",
                generateMinuteOptions(props.secondStep),
                (wall) => wall.getSeconds(),
                (value) => controller.setSecond(value)
              )
            : null,
          hourCycle === 12
            ? select(
                "AM/PM",
                [
                  ["AM", "AM"],
                  ["PM", "PM"]
                ],
                field(getMeridiem),
                (value) => controller.toggleMeridiem(value as Meridiem)
              )
            : null,
          button(resolvedSpec.value?.labels?.clear ?? "Clear", "×", () => controller.clear())
        ]);
      };

      const renderPresets = () => {
        const presets = resolvedSpec.value?.presets;
        if (!presets || presets.length === 0) return null;
        return h(
          "div",
          { "data-dtp-part": "presets" },
          presets.map((preset) =>
            button(preset.label, preset.label, () => controller.setValue(preset.getValue()), {
              "data-preset-id": preset.id
            })
          )
        );
      };

      return () => {
        // Reading `grid` subscribes the render to state and option changes.
        void picker.grid.value;
        return h(
          "div",
          {
            "data-dtp-root": "",
            role: "group",
            "aria-label":
              resolvedSpec.value?.labels?.dialogTitle ?? (withCalendar ? "Date and time" : "Time"),
            ...specAttrs.value
          },
          [
            ...(withCalendar ? renderCalendar() : []),
            withCalendar && props.granularity === "day" ? null : renderTime(),
            renderPresets()
          ]
        );
      };
    }
  });
}

export const DateTimePicker = createPicker("DateTimePicker", true);
export const TimePicker = createPicker("TimePicker", false);
