import { render } from "@testing-library/react";
import { enUS } from "date-fns/locale";
import { describe, expect, it } from "vitest";
import {
  DateTimeController,
  getCalendarMath,
  getDateTimeBounds as getCoreBounds,
  getCalendarDateParts as getCoreCalendarDateParts,
  isDateDisabled as isCoreDateDisabled,
  isTimeDisabled as isCoreTimeDisabled,
  normalizeCalendarSystem,
  setHourInCycle as setCoreHourInCycle,
  setMinutesValue as setCoreMinutesValue,
  setSecondsValue as setCoreSecondsValue
} from "../../packages/core/src";
import { createDateTimePickerStore, dateTimePicker } from "../../packages/svelte/src";
import { DateTimePicker, DateTimeRangePicker } from "../../src/components/date-time-picker";
import {
  createCalendarDateLibOverrides,
  getCalendarDateParts,
  setCalendarDatePart
} from "../../src/lib/calendar-systems";
import {
  formatDateTimeDisplay,
  getDateTimeBounds,
  isDateDisabled,
  isTimeDisabled,
  setHourInCycle,
  setMinutesValue,
  setSecondsValue
} from "../../src/lib/date-time";

describe("R1 audit regression guards", () => {
  it("P1-1: sanitizes invalid bounds and rejects invalid candidate dates", () => {
    const now = new Date(2026, 4, 15, 12, 0, 0);
    const invalid = new Date(Number.NaN);

    for (const boundsFn of [getDateTimeBounds, getCoreBounds]) {
      expect(boundsFn({ disablePast: true, minDate: invalid, now })).toEqual({
        minDate: now,
        maxDate: undefined
      });
      expect(boundsFn({ disableFuture: true, maxDate: invalid, now })).toEqual({
        minDate: undefined,
        maxDate: now
      });
      expect(boundsFn({ minDate: invalid, maxDate: invalid, now: invalid })).toEqual({
        minDate: undefined,
        maxDate: undefined
      });
    }

    for (const timeFn of [isTimeDisabled, isCoreTimeDisabled]) {
      expect(timeFn(invalid)).toBe(true);
      expect(timeFn(now, { minDate: invalid, maxDate: invalid })).toBe(false);
    }

    for (const dateFn of [isDateDisabled, isCoreDateDisabled]) {
      expect(dateFn(invalid)).toBe(true);
      expect(dateFn(now, invalid, invalid)).toBe(false);
    }
  });

  it("P1-2: guards NaN/Infinity in time and calendar setters and non-Gregorian math", () => {
    const base = new Date(2026, 4, 15, 14, 30, 45);
    const invalid = new Date(Number.NaN);

    for (const [h, m, s] of [
      [setHourInCycle, setMinutesValue, setSecondsValue],
      [setCoreHourInCycle, setCoreMinutesValue, setCoreSecondsValue]
    ] as const) {
      expect(Number.isFinite(h(base, Number.NaN, 24).getTime())).toBe(true);
      expect(Number.isFinite(h(base, Number.POSITIVE_INFINITY, 12).getTime())).toBe(true);
      expect(Number.isFinite(m(base, Number.NaN).getTime())).toBe(true);
      expect(Number.isFinite(s(base, Number.POSITIVE_INFINITY).getTime())).toBe(true);
    }

    expect(Number.isNaN(getCalendarDateParts(invalid, "persian").year)).toBe(true);
    expect(Number.isNaN(getCoreCalendarDateParts(invalid, "persian").year)).toBe(true);
    expect(Number.isNaN(getCalendarMath("persian").addYears(base, Number.NaN).getTime())).toBe(
      true
    );
    expect(
      Number.isNaN(getCalendarMath("persian").addMonths(base, Number.POSITIVE_INFINITY).getTime())
    ).toBe(true);
    expect(Number.isNaN(getCalendarMath("persian").addMonths(base, 50000).getTime())).toBe(true);
    expect(
      Number.isFinite(setCalendarDatePart(base, "gregory", "year", Number.NaN).getTime())
    ).toBe(true);
  });

  it("P1-3: falls back cleanly when formatStr contains invalid date-fns tokens", () => {
    const date = new Date(2026, 4, 15, 10, 30, 0);
    const out = formatDateTimeDisplay(date, {
      locale: enUS,
      formatStr: "YYYY-MM-DD"
    });
    expect(out.length).toBeGreaterThan(0);
    expect(out).toContain("2026");
  });

  it("P1-4: protects DateTimeController against invalid now/delta and unknown calendars", () => {
    const invalidNow = new Date(Number.NaN);
    const controller = new DateTimeController({
      now: invalidNow,
      calendar: "unknown-cal" as never
    });
    expect(controller.getOptions().calendar).toBe("gregory");
    expect(() => controller.getCalendarGrid()).not.toThrow();
    const monthBefore = controller.getState().month.getTime();
    controller.stepMonth(Number.NaN);
    expect(controller.getState().month.getTime()).toBe(monthBefore);

    expect(normalizeCalendarSystem("not-a-calendar")).toBe("gregory");
    expect(createCalendarDateLibOverrides("not-a-calendar" as never)).toBeUndefined();
  });

  it("P2-1: restores uncontrolled DateTimePicker and DateTimeRangePicker on native form reset", () => {
    const initial = new Date(2026, 4, 15, 9, 0, 0);
    const { container } = render(
      <form>
        <DateTimePicker name="single" defaultValue={initial} />
        <DateTimeRangePicker name="range" defaultValue={{ from: initial, to: initial }} />
        <button type="reset">Reset</button>
      </form>
    );
    const form = container.querySelector("form")!;
    expect(() => form.reset()).not.toThrow();
    const singleInput = container.querySelector<HTMLInputElement>('input[name="single"]');
    expect(singleInput?.value).toBe(initial.toISOString());
    const fromInput = container.querySelector<HTMLInputElement>('input[name="rangeFrom"]');
    expect(fromInput?.value).toBe(initial.toISOString());
  });

  it("R2-P1: normalizes svelte action input in the configured timeZone", () => {
    const input = document.createElement("input");
    input.type = "text";
    document.body.append(input);
    const store = createDateTimePickerStore({
      timeZone: "Asia/Seoul",
      granularity: "day"
    });
    const action = dateTimePicker(input, { store });
    try {
      input.value = "2026-04-15 03:00";
      input.dispatchEvent(new Event("change"));
      expect(store.controller.getState().value?.toISOString()).toBe("2026-04-14T15:00:00.000Z");
    } finally {
      action.destroy();
      input.remove();
    }
  });
});
