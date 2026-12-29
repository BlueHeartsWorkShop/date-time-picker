import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, h, nextTick, ref } from "vue";
import * as rootCalendar from "@/lib/calendar-systems";
import * as rootTime from "@/lib/date-time";
import * as core from "../../packages/core/src/index";
import { createDateTimePickerStore, dateTimePicker } from "../../packages/svelte/src/index";
import { DateTimePicker, TimePicker, useDateTimePicker } from "../../packages/vue/src/index";
import { type DtpChangeDetail, defineDateTimePickerElements } from "../../packages/wc/src/index";

const CALENDARS: core.CalendarSystem[] = [
  "gregory",
  "buddhist",
  "japanese",
  "roc",
  "persian",
  "islamic-umalqura",
  "islamic-civil",
  "islamic-tbla",
  "islamic-rgsa",
  "hebrew",
  "chinese",
  "dangi",
  "indian",
  "ethiopic",
  "coptic"
];
const NOW = new Date(2026, 4, 15, 9, 30);
const at = (day: number, hour = 9, minute = 30) => new Date(2026, 4, day, hour, minute);

afterEach(() => {
  document.body.replaceChildren();
});

describe("core calendar engine", () => {
  it.each(CALENDARS)("matches the root implementation for %s", (calendar) => {
    for (const date of [new Date(2026, 0, 1), new Date(2026, 2, 21), new Date(2025, 8, 30)]) {
      expect(core.getCalendarDateParts(date, calendar, "en-US")).toEqual(
        rootCalendar.getCalendarDateParts(date, calendar, "en-US")
      );
      expect(core.getCalendarMonthsInYear(date, calendar)).toBe(
        rootCalendar.getCalendarMonthsInYear(date, calendar)
      );
      expect(core.getCalendarDaysInMonth(date, calendar)).toBe(
        rootCalendar.getCalendarDaysInMonth(date, calendar)
      );
      for (const part of ["year", "month", "day"] as const) {
        expect(core.stepCalendarDatePart(date, calendar, part, 1).getTime()).toBe(
          rootCalendar.stepCalendarDatePart(date, calendar, part, 1).getTime()
        );
      }
    }
  });

  it.each(CALENDARS)("renders a complete month grid for %s", (calendar) => {
    const controller = new core.DateTimeController({ calendar, value: NOW, now: NOW });
    const days = controller.getCalendarGrid().weeks.flat();
    const inMonth = days.filter((day) => day.inMonth);

    expect(days.length % 7).toBe(0);
    expect(inMonth.length).toBe(core.getCalendarDaysInMonth(NOW, calendar));
    expect(inMonth.filter((day) => day.selected)).toHaveLength(1);
    expect(core.getCalendarDateParts(inMonth[0]!.date, calendar).day).toBe(1);
  });

  it("shares locale helpers with the root package", () => {
    for (const locale of ["ko-KR", "en-US", "ar-SA", "fa-IR", "he-IL", "th-TH"]) {
      expect(core.getLocaleDirection(locale)).toBe(rootCalendar.getLocaleDirection(locale));
      expect(core.getLocaleWeekendDays(locale)).toEqual(rootCalendar.getLocaleWeekendDays(locale));
      expect(core.getLocaleDateSegmentOrder(locale)).toBe(
        rootCalendar.getLocaleDateSegmentOrder(locale)
      );
      expect(core.getLocaleDefaultCalendar(locale)).toBe(
        rootCalendar.getLocaleDefaultCalendar(locale)
      );
      expect(core.getLocaleDefaultNumerals({ code: locale })).toBe(
        rootCalendar.getLocaleDefaultNumerals(locale)
      );
    }
  });
});

describe("core time utilities", () => {
  it("round-trips wall clock time across DST transitions", () => {
    const zone = "America/New_York";
    const gap = new core.WallDate(core.createUtcDate(2026, 2, 8, 2, 30).getTime());
    expect(core.fromZonedWallDate(gap, zone).toISOString()).toBe("2026-03-08T07:30:00.000Z");

    // Both occurrences of 01:30 keep their own offset.
    for (const iso of ["2026-11-01T05:30:00.000Z", "2026-11-01T06:30:00.000Z"]) {
      const instant = new Date(iso);
      const wall = core.toZonedWallDate(instant, zone);
      expect([wall.getHours(), wall.getMinutes()]).toEqual([1, 30]);
      expect(core.fromZonedWallDate(wall, zone, instant).toISOString()).toBe(iso);
    }
  });

  it("matches root date-time helpers", () => {
    const date = at(15, 14, 47);
    expect(core.setHourInCycle(date, 3, 12, "AM")).toEqual(
      rootTime.setHourInCycle(date, 3, 12, "AM")
    );
    expect(core.stepTimeSegment(date, "minute", 1, 15)).toEqual(
      rootTime.stepTimeSegment(date, "minute", 1, 15)
    );
    expect(core.toggleMeridiem(date, "AM")).toEqual(rootTime.toggleMeridiem(date, "AM"));
    expect(core.clampDateTime(date, at(16))).toEqual(rootTime.clampDateTime(date, at(16)));
    expect(core.mergeDatePreserveTime(at(1), date)).toEqual(
      rootTime.mergeDatePreserveTime(at(1), date)
    );
    expect(core.generateMinuteOptions(15)).toEqual(rootTime.generateMinuteOptions(15));
    expect(core.parseTimeSegmentInput("١٢", "hour", 12)).toBe(12);
    const range = { from: at(20), to: at(10) };
    expect(core.normalizeDateTimeRange(range)).toEqual(rootTime.normalizeDateTimeRange(range));
  });

  it("parses and writes input values in a time zone", () => {
    const parsed = core.parseDateTimeInput("2026-05-15 09:30", "Asia/Seoul");
    expect(parsed?.toISOString()).toBe("2026-05-15T00:30:00.000Z");
    expect(core.toDateTimeInputValue(parsed, "Asia/Seoul")).toBe("2026-05-15T09:30");
    expect(core.parseDateTimeInput("2026-02-30 10:00")).toBeNull();
    expect(core.parseDateTimeInput("tomorrow")).toBeNull();
  });
});

describe("DateTimeController", () => {
  it("publishes new snapshots and reports user changes only", () => {
    const onChange = vi.fn();
    const listener = vi.fn();
    const controller = new core.DateTimeController({ now: NOW, onChange });
    const unsubscribe = controller.subscribe(listener);
    const initial = controller.getState();

    controller.setValue(at(10));
    expect(onChange).not.toHaveBeenCalled();
    expect(controller.getState()).not.toBe(initial);

    expect(controller.selectDate(at(20, 0, 0))).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(at(20));
    controller.setHour(3, "PM");
    controller.setMinute(45);
    controller.toggleMeridiem();
    expect(controller.getState().value).toEqual(at(20, 3, 45));
    controller.clear();
    expect(onChange).toHaveBeenLastCalledWith(null);

    unsubscribe();
    listener.mockClear();
    controller.setValue(at(1));
    expect(listener).not.toHaveBeenCalled();
  });

  it("keeps a draft until confirmed", () => {
    const onChange = vi.fn();
    const controller = new core.DateTimeController({
      value: at(15),
      autoConfirm: false,
      onChange
    });
    controller.setMinute(0);
    expect(controller.getState().value).toEqual(at(15));
    controller.reset();
    expect(controller.getState().draft).toEqual(at(15));
    controller.setMinute(0);
    controller.confirm();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(at(15, 9, 0));
  });

  it("enforces constraints and disabled state", () => {
    const controller = new core.DateTimeController({
      value: at(15, 12, 0),
      minDate: at(10, 10, 0),
      maxDate: at(20, 18, 0),
      disabledDate: (day) => day.getDate() === 12,
      disabledTime: (date) => date.getHours() === 13
    });
    expect(controller.selectDate(at(9))).toBe(false);
    expect(controller.selectDate(at(12))).toBe(false);
    expect(controller.setHour(1, "PM")).toBe(false);
    expect(controller.isDateDisabled(at(21))).toBe(true);
    expect(controller.isTimeDisabled(at(20, 19, 0))).toBe(true);

    // An earlier time on the first allowed day snaps to the bound.
    controller.setValue(at(15, 8, 0));
    expect(controller.selectDate(at(10))).toBe(true);
    expect(controller.getState().value).toEqual(at(10, 10, 0));

    controller.setOptions({ disabled: true });
    expect(controller.setMinute(5)).toBe(false);
    controller.clear();
    expect(controller.getState().value).not.toBeNull();
  });

  it("edits wall time in the configured zone and formats it", () => {
    const controller = new core.DateTimeController({
      value: new Date("2026-05-15T00:30:00Z"),
      timeZone: "Asia/Seoul",
      hourCycle: 24,
      locale: "en-US"
    });
    controller.setHour(23);
    expect(controller.getState().value?.toISOString()).toBe("2026-05-15T14:30:00.000Z");
    expect(controller.formatValue()).toContain("23:30");
    controller.stepMonth(1);
    expect(controller.getState().month.getMonth()).toBe(5);
  });

  it("notifies subscribers once per action in autoConfirm mode with matching draft and value", () => {
    const listener = vi.fn();
    const controller = new core.DateTimeController({
      value: at(15, 9, 30),
      autoConfirm: true
    });
    controller.subscribe(listener);

    controller.selectDate(at(20));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].draft).toEqual(listener.mock.calls[0]?.[0].value);

    listener.mockClear();
    controller.setHour(11, "AM");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].draft).toEqual(listener.mock.calls[0]?.[0].value);

    listener.mockClear();
    controller.setMinute(45);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].draft).toEqual(listener.mock.calls[0]?.[0].value);

    listener.mockClear();
    controller.clear();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0].draft).toBeNull();
    expect(listener.mock.calls[0]?.[0].value).toBeNull();
  });

  it("returns a shallow copy from getOptions and skips notify for unchanged setOptions", () => {
    const listener = vi.fn();
    const controller = new core.DateTimeController({
      value: at(15),
      hourCycle: 24,
      locale: "en-US"
    });
    controller.subscribe(listener);

    const snapshot = controller.getOptions() as core.DateTimeControllerOptions;
    snapshot.hourCycle = 12;
    expect(controller.getOptions().hourCycle).toBe(24);

    controller.setOptions({ hourCycle: 24, locale: "en-US" });
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("web components", () => {
  it("renders, follows attributes and emits dtp-change", () => {
    defineDateTimePickerElements();
    defineDateTimePickerElements();
    const element = document.createElement("dtp-date-time-picker");
    element.setAttribute("value", at(15).toISOString());
    element.setAttribute("locale", "en-US");
    const changes: DtpChangeDetail[] = [];
    element.addEventListener("dtp-change", (event) => {
      changes.push((event as CustomEvent<DtpChangeDetail>).detail);
    });
    document.body.append(element);

    const caption = () => element.querySelector('[data-dtp-part="caption"]')?.textContent;
    const day = (label: string) =>
      [...element.querySelectorAll<HTMLButtonElement>("td button")].find(
        (button) => button.textContent === label
      )!;
    expect(caption()).toBe("May 2026");
    expect(day("15").getAttribute("aria-pressed")).toBe("true");

    day("20").click();
    expect(changes).toEqual([{ value: at(20), iso: at(20).toISOString() }]);

    element.setAttribute("hour-cycle", "24");
    expect(element.querySelector('[aria-label="AM/PM"]')).toBeNull();
    const hour = element.querySelector<HTMLSelectElement>('[aria-label="Hour"]')!;
    hour.value = "22";
    hour.dispatchEvent(new Event("change"));
    expect(element.value).toEqual(at(20, 22, 30));

    element.setAttribute("disabled", "");
    expect(day("21").disabled).toBe(true);
    element.setAttribute("value", "");
    expect(element.value).toBeNull();
  });

  it("renders a time-only picker", () => {
    defineDateTimePickerElements();
    const element = document.createElement("dtp-time-picker");
    element.setAttribute("time-zone", "Asia/Seoul");
    element.setAttribute("value", "2026-05-15T09:30:00+09:00");
    element.setAttribute("calendar", "buddhist");
    document.body.append(element);

    expect(element.querySelector("table")).toBeNull();
    expect(element.querySelector<HTMLSelectElement>('[aria-label="Hour"]')?.value).toBe("9");
    element.querySelector<HTMLButtonElement>('[aria-label="Clear"]')?.click();
    expect(element.value).toBeNull();
    expect(element.querySelector<HTMLSelectElement>('[aria-label="Hour"]')?.value).toBe("");
  });

  it("preserves focus when mounted inside a ShadowRoot", () => {
    defineDateTimePickerElements();
    const host = document.body.appendChild(document.createElement("div"));
    const shadow = host.attachShadow({ mode: "open" });
    const element = document.createElement("dtp-date-time-picker");
    element.setAttribute("value", at(15).toISOString());
    element.setAttribute("locale", "en-US");
    shadow.append(element);

    const next = element.querySelector<HTMLButtonElement>('[data-dtp-key="next"]')!;
    next.focus();
    expect(shadow.activeElement).toBe(next);

    next.click();
    const nextAfter = element.querySelector<HTMLButtonElement>('[data-dtp-key="next"]')!;
    expect(nextAfter).not.toBe(next);
    expect(shadow.activeElement).toBe(nextAfter);
  });
});

describe("Vue adapter", () => {
  it("keeps the composable reactive", async () => {
    const locale = ref("en-US");
    const picker = useDateTimePicker(() => ({ locale: locale.value, now: NOW }));
    expect(picker.value.value).toBeNull();

    picker.selectDate(at(20));
    expect(picker.value.value).toEqual(at(20));
    expect(picker.formatted.value).toContain("May 20, 2026");

    locale.value = "ko-KR";
    await nextTick();
    expect(picker.grid.value.caption).toContain("5월");
    // Unrelated option changes must not discard an uncontrolled value.
    expect(picker.value.value).toEqual(at(20));
  });

  it("supports v-model on the component", async () => {
    const value = ref<Date | null>(at(15));
    const host = document.body.appendChild(document.createElement("div"));
    const app = createApp({
      render: () =>
        h(DateTimePicker, {
          modelValue: value.value,
          locale: "en-US",
          "onUpdate:modelValue": (next: Date | null) => {
            value.value = next;
          }
        })
    });
    app.mount(host);

    const button = (label: string) =>
      [...host.querySelectorAll<HTMLButtonElement>("td button")].find(
        (item) => item.textContent === label
      )!;
    button("20").click();
    await nextTick();
    expect(value.value).toEqual(at(20));
    expect(button("20").getAttribute("aria-pressed")).toBe("true");

    value.value = at(3, 11, 5);
    await nextTick();
    expect(button("3").getAttribute("aria-pressed")).toBe("true");
    expect(host.querySelector<HTMLSelectElement>('[aria-label="Minute"]')?.value).toBe("5");
    app.unmount();
  });

  it("renders a time-only component", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const app = createApp(TimePicker, { modelValue: at(15), hourCycle: 24 });
    app.mount(host);
    expect(host.querySelector("table")).toBeNull();
    expect(host.querySelector<HTMLSelectElement>('[aria-label="Hour"]')?.value).toBe("9");
    app.unmount();
  });

  it("exposes dispose() to unsubscribe outside a component scope", () => {
    const picker = useDateTimePicker({ value: at(15), now: NOW });
    expect(picker.value.value).toEqual(at(15));

    picker.dispose();
    picker.controller.setValue(at(20));
    expect(picker.value.value).toEqual(at(15));
  });
});

describe("Svelte adapter", () => {
  it("implements the store contract", () => {
    const store = createDateTimePickerStore({ now: NOW });
    const run = vi.fn();
    const unsubscribe = store.subscribe(run);
    expect(run).toHaveBeenCalledExactlyOnceWith(store.controller.getState());

    store.selectDate(at(20));
    expect(run.mock.lastCall?.[0].value).toEqual(at(20));
    store.setMinute(15);
    expect(run.mock.lastCall?.[0].value).toEqual(at(20, 9, 15));

    unsubscribe();
    run.mockClear();
    store.clear();
    expect(run).not.toHaveBeenCalled();
  });

  it("binds an input through the action", () => {
    const input = document.body.appendChild(document.createElement("input"));
    input.type = "datetime-local";
    const onChange = vi.fn();
    const events = vi.fn();
    input.addEventListener("dtp-change", events);
    const action = dateTimePicker(input, { value: at(15), maxDate: at(25), onChange });
    expect(input.value).toBe("2026-05-15T09:30");

    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event("change"));
    };
    type("2026-05-18T10:00");
    expect(onChange).toHaveBeenLastCalledWith(at(18, 10, 0));
    type("2026-05-30T10:00");
    expect(input.value).toBe("2026-05-18T10:00");

    action.update({ value: at(1), maxDate: at(25), onChange });
    expect(input.value).toBe("2026-05-01T09:30");
    expect(events).toHaveBeenCalledTimes(1);

    type("");
    expect(onChange).toHaveBeenLastCalledWith(null);
    action.destroy();
    type("2026-05-02T10:00");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("shares a store with a container node", () => {
    const node = document.body.appendChild(document.createElement("div"));
    const store = createDateTimePickerStore({ now: NOW });
    const events = vi.fn();
    node.addEventListener("dtp-change", events);
    const action = dateTimePicker(node, { store });
    store.selectDate(at(20));
    expect(node.dataset.value).toBe(at(20).toISOString());
    expect(events).toHaveBeenCalledTimes(1);
    action.destroy();
  });

  it("resets silent flag even if store.setOptions throws during update()", () => {
    const input = document.body.appendChild(document.createElement("input"));
    input.type = "datetime-local";
    const store = createDateTimePickerStore({ value: at(15) });
    const onChange = vi.fn();
    const events = vi.fn();
    input.addEventListener("dtp-change", events);
    const action = dateTimePicker(input, { store, onChange });

    const spy = vi.spyOn(store, "setOptions").mockImplementationOnce(() => {
      throw new Error("boom");
    });
    expect(() => action.update({ store, disabled: true, onChange })).toThrow("boom");
    spy.mockRestore();

    store.selectDate(at(20));
    expect(onChange).toHaveBeenLastCalledWith(at(20));
    expect(events).toHaveBeenCalledTimes(1);
    action.destroy();
  });
});

describe("multi-framework 1-prop YAML spec support", () => {
  const pickerYaml = `
version: 1
mode: dialog
design:
  theme: ocean
  density: compact
presets:
  - id: plus-30m
    label: In 30m
    offsetMinutes: 30
`;

  it("applies YAML spec in Vue DateTimePicker", async () => {
    const value = ref<Date | null>(at(15));
    const host = document.body.appendChild(document.createElement("div"));
    const app = createApp({
      render: () =>
        h(DateTimePicker, {
          spec: pickerYaml,
          modelValue: value.value,
          "onUpdate:modelValue": (next: Date | null) => {
            value.value = next;
          }
        })
    });
    app.mount(host);

    const root = host.querySelector("[data-dtp-root]");
    expect(root?.getAttribute("data-dtp-mode")).toBe("dialog");
    expect(root?.getAttribute("data-dtp-theme")).toBe("ocean");
    expect(root?.getAttribute("data-dtp-density")).toBe("compact");

    const preset = host.querySelector<HTMLButtonElement>('[data-preset-id="plus-30m"]');
    expect(preset?.textContent).toBe("In 30m");
    preset?.click();
    await nextTick();
    expect(value.value).toBeInstanceOf(Date);
    app.unmount();
  });

  it("applies and clears YAML spec data attributes in Svelte action", () => {
    const node = document.body.appendChild(document.createElement("div"));
    const action = dateTimePicker(node, { spec: pickerYaml, now: NOW });

    expect(node.getAttribute("data-dtp-mode")).toBe("dialog");
    expect(node.getAttribute("data-dtp-theme")).toBe("ocean");
    expect(node.getAttribute("data-dtp-density")).toBe("compact");

    action.update({ now: NOW });
    expect(node.getAttribute("data-dtp-mode")).toBeNull();
    expect(node.getAttribute("data-dtp-theme")).toBeNull();
    action.destroy();
  });

  it("applies YAML spec property and attribute in Web Component", () => {
    defineDateTimePickerElements();
    const element = document.createElement("dtp-date-time-picker");
    element.setAttribute("spec", pickerYaml);
    document.body.append(element);

    const root = element.querySelector("[data-dtp-root]");
    expect(root?.getAttribute("data-dtp-mode")).toBe("dialog");
    expect(root?.getAttribute("data-dtp-theme")).toBe("ocean");
    expect(root?.getAttribute("data-dtp-density")).toBe("compact");

    const preset = element.querySelector<HTMLButtonElement>('[data-preset-id="plus-30m"]');
    expect(preset?.textContent).toBe("In 30m");
    preset?.click();
    expect(element.value).toBeInstanceOf(Date);
  });
});
