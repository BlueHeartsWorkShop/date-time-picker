import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { enUS, faIR, ko } from "date-fns/locale";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildCalendarLocaleTag,
  Calendar,
  type CalendarSystem,
  createDefaultDateTimePresets,
  DateTimePicker,
  DateTimeRangePicker,
  getCalendarDateParts,
  getCalendarMonthsInYear,
  keepOverlayOpenForQuickJump,
  TimePickerPanel,
  type TimePickerStyle
} from "@/index";

afterEach(cleanup);

function quickJump(container: HTMLElement) {
  return container.querySelector<HTMLElement>('[data-slot="calendar-quick-jump"]')!;
}

function caption(container: HTMLElement) {
  return container.querySelector<HTMLButtonElement>('[data-slot="calendar-quick-jump-caption"]')!;
}

async function expectAccessible(container: HTMLElement) {
  const result = await axe.run(container, {
    rules: {
      // jsdom has no canvas for contrast or icon-ligature measurements.
      "color-contrast": { enabled: false },
      "label-content-name-mismatch": { enabled: false },
      region: { enabled: false }
    }
  });
  expect(result.violations).toEqual([]);
}

describe("Calendar quick jump", () => {
  it("drills into a bounded Gregorian decade, selects a month, and restores caption focus", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { container } = render(
      <Calendar
        quickJump
        captionLayout="dropdown"
        defaultMonth={new Date(2026, 4, 1)}
        startMonth={new Date(2025, 3, 15)}
        endMonth={new Date(2032, 1, 15)}
        locale={enUS}
        onMonthChange={onMonthChange}
      />
    );
    const root = quickJump(container);
    expect(root).toHaveAttribute("data-view", "day");
    expect(caption(root)).toHaveAccessibleName("May 2026");

    caption(root).focus();
    await user.keyboard("{Enter}");
    expect(root).toHaveAttribute("data-view", "month");
    expect(caption(root)).toHaveFocus();
    expect(within(root).getByRole("button", { name: "May", pressed: true })).toBeEnabled();
    await user.keyboard(" ");
    expect(root).toHaveAttribute("data-view", "year");
    expect(within(root).getByRole("button", { name: "2024" })).toBeDisabled();
    expect(within(root).getByRole("button", { name: "Previous decade" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    await user.click(within(root).getByRole("button", { name: "Next decade" }));
    expect(within(root).getByRole("button", { name: "2032" })).toBeEnabled();
    expect(within(root).getByRole("button", { name: "2033" })).toBeDisabled();
    expect(within(root).getByRole("button", { name: "Next decade" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    await user.click(within(root).getByRole("button", { name: "Previous decade" }));
    await user.click(within(root).getByRole("button", { name: "2025" }));
    expect(root).toHaveAttribute("data-view", "month");
    expect(within(root).getByRole("button", { name: "Mar" })).toBeDisabled();
    expect(onMonthChange).not.toHaveBeenCalled();
    const april = within(root).getByRole("button", { name: "Apr" });
    april.focus();
    await user.keyboard("{ArrowRight}");
    expect(within(root).getByRole("button", { name: "May" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(root).toHaveAttribute("data-view", "day");
    expect(caption(root)).toHaveAccessibleName("May 2025");
    expect(caption(root)).toHaveFocus();
    expect(onMonthChange).toHaveBeenCalledExactlyOnceWith(new Date(2025, 4, 1));
  });

  it("uses localized Persian dates and RTL keyboard navigation", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const initial = new Date(2026, 4, 15);
    const { container } = render(
      <Calendar
        quickJump
        calendar="persian"
        locale={faIR}
        defaultMonth={initial}
        onMonthChange={onMonthChange}
      />
    );
    const root = quickJump(container);
    const tag = buildCalendarLocaleTag(faIR.code, "persian");
    expect(root.closest("[dir]")).toHaveAttribute("dir", "rtl");
    expect(caption(root)).toHaveAccessibleName(
      new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" }).format(initial)
    );
    await user.click(caption(root));
    await user.click(caption(root));
    const year = new Intl.NumberFormat(tag, { useGrouping: false }).format(1404);
    await user.click(within(root).getByRole("button", { name: year }));
    const options = within(within(root).getByRole("group")).getAllByRole("button");
    options[0]?.focus();
    await user.keyboard("{ArrowLeft}");
    expect(options[1]).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(root).toHaveAttribute("data-view", "day");
    expect(onMonthChange).toHaveBeenCalledTimes(1);
    expect(getCalendarDateParts(onMonthChange.mock.calls[0]?.[0], "persian")).toMatchObject({
      year: 1404,
      monthNumber: 2,
      day: 1
    });
    await user.click(caption(root));
    await user.click(caption(root));
    await expectAccessible(container);
    await user.keyboard("{Escape}");
    expect(root).toHaveAttribute("data-view", "day");
    expect(caption(root)).toHaveFocus();
    expect(onMonthChange).toHaveBeenCalledTimes(1);
  });

  const calendarSystems: CalendarSystem[] = [
    "gregory",
    "buddhist",
    "japanese",
    "roc",
    "persian",
    "indian",
    "hebrew",
    "coptic",
    "islamic-civil",
    "islamic-tbla",
    "islamic-umalqura",
    "islamic-rgsa",
    "ethiopic",
    "chinese",
    "dangi"
  ];

  it.each(calendarSystems)(
    "renders actual months and 12 navigable year choices for %s",
    async (calendar) => {
      const user = userEvent.setup();
      const date = new Date(2024, 1, 15); // Hebrew leap year
      const onMonthChange = vi.fn();
      const { container } = render(
        <Calendar
          quickJump
          defaultMonth={date}
          calendar={calendar}
          locale={enUS}
          onMonthChange={onMonthChange}
        />
      );
      const root = quickJump(container);
      const choices = () => within(within(root).getByRole("group")).getAllByRole("button");
      await user.click(caption(root));
      expect(choices()).toHaveLength(getCalendarMonthsInYear(date, calendar));
      if (calendar === "hebrew") expect(choices()).toHaveLength(13);
      await user.click(caption(root));
      expect(choices()).toHaveLength(12);
      const activeYear = within(within(root).getByRole("group")).getByRole("button", {
        pressed: true
      });
      await user.click(activeYear);
      expect(root).toHaveAttribute("data-view", "month");
      const activeMonth = within(within(root).getByRole("group")).getByRole("button", {
        pressed: true
      });
      await user.click(activeMonth);
      expect(root).toHaveAttribute("data-view", "day");
      expect(onMonthChange).toHaveBeenCalledTimes(1);
    }
  );
});

describe("TimePickerPanel wheel", () => {
  const timePickerStyle: TimePickerStyle = "wheel";
  const value = new Date(2026, 4, 15, 9, 15, 15);

  it("renders four scroll-snap columns and accepts clicks, arrows, and numeric input", async () => {
    const user = userEvent.setup();
    function ControlledTime() {
      const [time, setTime] = React.useState(value);
      return (
        <TimePickerPanel
          value={time}
          onChange={setTime}
          locale={enUS}
          timePickerStyle={timePickerStyle}
          minuteStep={15}
          showSeconds
          secondStep={15}
        />
      );
    }
    const { container } = render(<ControlledTime />);
    expect(container.querySelector('[data-slot="time-picker-panel"]')).toHaveAttribute(
      "data-time-picker-style",
      "wheel"
    );
    const wheels = container.querySelectorAll('[data-slot="time-picker-wheel"]');
    expect(wheels).toHaveLength(4);
    for (const wheel of wheels) {
      expect(wheel).toHaveClass("snap-y", "snap-mandatory", "overflow-y-auto");
      expect(wheel.querySelector("button")).toHaveClass("snap-center");
    }

    const minuteWheel = screen.getByRole("group", { name: "Min list" });
    const thirty = within(minuteWheel).getByRole("button", { name: "30 Min" });
    await user.click(thirty);
    expect(thirty).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowDown}");
    expect(
      within(minuteWheel).getByRole("button", { name: "45 Min", pressed: true })
    ).toHaveFocus();
    const minute = screen.getByRole("textbox", { name: "Min" });
    await user.clear(minute);
    await user.type(minute, "20");
    expect(minute).toHaveValue("20");
    await user.click(screen.getByRole("button", { name: "PM" }));
    expect(screen.getByRole("button", { name: "PM", pressed: true })).toBeEnabled();
    await expectAccessible(container);
  });

  it("debounces scrolling and centers the closest enabled option without emitting twice", async () => {
    const onChange = vi.fn();
    render(
      <TimePickerPanel
        value={value}
        onChange={onChange}
        locale={enUS}
        timePickerStyle={timePickerStyle}
        hourCycle={24}
        minuteStep={15}
        disabledTime={(date) => date.getMinutes() === 30}
      />
    );
    const column = screen.getByRole("group", { name: "Min list" });
    const options = within(column).getAllByRole("button");
    Object.defineProperty(column, "clientHeight", { value: 160 });
    for (const [index, option] of options.entries()) {
      vi.spyOn(option, "getBoundingClientRect").mockImplementation(() => {
        return new DOMRect(0, 64 + index * 32 - column.scrollTop, 40, 32);
      });
    }
    expect(options[2]).toBeDisabled();
    column.scrollTop = 32;
    fireEvent.scroll(column);
    column.scrollTop = 70;
    fireEvent.scroll(column);
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 4, 15, 9, 45))
    );
    expect(column.scrollTop).toBe(96);
    fireEvent.scroll(column);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe("Picker integration and presets", () => {
  const now = new Date(2026, 4, 31, 14, 23, 17, 42);

  it("localizes the default presets and resolves fresh dates without mutating now", () => {
    const english = createDefaultDateTimePresets(enUS);
    expect(english.map(({ label }) => label)).toEqual([
      "Now",
      "Today 09:00",
      "Tomorrow 09:00",
      "Next Week 09:00"
    ]);
    expect(createDefaultDateTimePresets(ko).map(({ label }) => label)).toEqual([
      "지금",
      "오늘 09:00",
      "내일 09:00",
      "다음 주 09:00"
    ]);
    expect(createDefaultDateTimePresets()).toEqual(
      expect.arrayContaining([expect.objectContaining({ label: "오늘 09:00" })])
    );
    expect(english.map(({ value }) => (typeof value === "function" ? value(now) : value))).toEqual([
      now,
      new Date(2026, 4, 31, 9),
      new Date(2026, 5, 1, 9),
      new Date(2026, 5, 7, 9)
    ]);
    expect(now).toEqual(new Date(2026, 4, 31, 14, 23, 17, 42));
  });

  it("renders a sidebar in the single picker, applies presets, and keeps the overlay open on quick-jump Escape", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateTimePicker
        defaultOpen
        defaultValue={now}
        nowProvider={() => now}
        needConfirm={false}
        onChange={onChange}
        locale={enUS}
        quickJump
        timePickerStyle="wheel"
        presetLayout="sidebar"
        presets={createDefaultDateTimePresets(enUS)}
      />
    );
    const overlay = screen.getByRole("dialog");
    expect(overlay.querySelector('[data-slot="time-picker-panel"]')).toHaveAttribute(
      "data-time-picker-style",
      "wheel"
    );
    const sidebar = overlay.querySelector<HTMLElement>('[data-preset-layout="sidebar"]')!;
    expect(sidebar).toHaveClass("flex-col");
    await user.click(caption(overlay));
    await user.keyboard("{Escape}");
    expect(quickJump(overlay)).toHaveAttribute("data-view", "day");
    expect(overlay).toBeVisible();
    await user.click(within(sidebar).getByRole("button", { name: "Tomorrow 09:00" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 5, 1, 9));
  });

  it("forwards quick jump and wheel through the range picker dialog", async () => {
    const user = userEvent.setup();
    render(
      <DateTimeRangePicker
        mode="dialog"
        defaultOpen
        defaultValue={{ from: now, to: null }}
        locale={enUS}
        quickJump
        timePickerStyle="wheel"
      />
    );
    const overlay = screen.getByRole("dialog");
    expect(overlay.querySelector('[data-slot="time-picker-panel"]')).toHaveAttribute(
      "data-time-picker-style",
      "wheel"
    );
    await user.click(caption(overlay));
    expect(quickJump(overlay)).toHaveAttribute("data-view", "month");
    await user.keyboard("{Escape}");
    expect(quickJump(overlay)).toHaveAttribute("data-view", "day");
    expect(overlay).toBeVisible();
  });

  it("exports keepOverlayOpenForQuickJump from the root entry", () => {
    expect(typeof keepOverlayOpenForQuickJump).toBe("function");
  });

  it("supports Home and End keyboard navigation on WheelColumn to jump to first/last enabled option", async () => {
    const user = userEvent.setup();
    function ControlledWheel() {
      const [time, setTime] = React.useState(new Date(2026, 4, 15, 9, 30));
      return (
        <TimePickerPanel
          value={time}
          onChange={setTime}
          locale={enUS}
          timePickerStyle="wheel"
          hourCycle={24}
          minuteStep={15}
          disabledTime={(date) => date.getMinutes() === 0 || date.getMinutes() === 45}
        />
      );
    }
    render(<ControlledWheel />);
    const column = screen.getByRole("group", { name: "Min list" });
    const thirty = within(column).getByRole("button", { name: "30 Min" });
    thirty.focus();
    await user.keyboard("{Home}");
    expect(within(column).getByRole("button", { name: "15 Min", pressed: true })).toHaveFocus();
    await user.keyboard("{End}");
    expect(within(column).getByRole("button", { name: "30 Min", pressed: true })).toHaveFocus();
  });

  it("resolves createDefaultDateTimePresets 'Today 09:00' in the configured timeZone", () => {
    const presets = createDefaultDateTimePresets(enUS, "Asia/Tokyo");
    const today9 = presets.find((preset) => preset.label === "Today 09:00");
    expect(today9).toBeDefined();
    const base = new Date("2026-05-15T14:00:00Z");
    const resolved = typeof today9!.value === "function" ? today9!.value(base) : today9!.value;
    expect(resolved.toISOString()).toBe("2026-05-15T00:00:00.000Z");
  });
});
