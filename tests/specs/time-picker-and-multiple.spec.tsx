import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { enUS, ko } from "date-fns/locale";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DateTimeMultiplePicker, DateTimeMultiplePickerPanel, TimePicker } from "@/index";

const may = (day: number, hour = 0, minute = 0, second = 0) =>
  new Date(2026, 4, day, hour, minute, second);
const now = () => may(15, 14, 30);
const dayButton = (day: number) =>
  within(screen.getByRole("grid")).getByRole("button", {
    name: new RegExp(`May ${day}(?:th|st|nd|rd)?, 2026`)
  });

async function expectNoAxeViolations(root: HTMLElement) {
  // jsdom has no canvas drawing context for axe's icon-ligature detection.
  const canvasContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  try {
    const result = await axe.run(root, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } }
    });
    expect(result.violations).toEqual([]);
  } finally {
    canvasContext.mockRestore();
  }
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TimePicker", () => {
  it("renders only localized time, with a button ref and form label", () => {
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(
      <>
        <label htmlFor="time">Start time</label>
        <TimePicker id="time" ref={ref} value={may(15, 14, 30, 25)} locale={enUS} showSeconds />
      </>
    );
    expect(ref.current).toBe(screen.getByLabelText("Start time"));
    expect(ref.current).toHaveTextContent(/2:30:25\s*PM/);
    rerender(
      <TimePicker
        value={new Date("2026-05-15T00:30:25Z")}
        locale={ko}
        hourCycle={24}
        timeZone="Asia/Seoul"
        showTimeZone
      />
    );
    expect(screen.getByRole("button")).toHaveTextContent(/09:30.+/);
  });

  it("commits a confirmed uncontrolled draft and clears with the keyboard", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const onClose = vi.fn();
    render(
      <TimePicker
        locale={enUS}
        hourCycle={24}
        defaultValue={now()}
        onChange={changed}
        onClose={onClose}
        clearable
      />
    );
    const trigger = screen.getByRole("button", { name: "14:30" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "16Hour" }));
    expect(changed).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(changed).toHaveBeenLastCalledWith(may(15, 16, 30));
    expect(trigger).toHaveTextContent("16:30");
    expect(onClose).toHaveBeenCalledOnce();
    await user.keyboard("{Delete}");
    expect(changed).toHaveBeenLastCalledWith(null);
    expect(trigger).toHaveTextContent("Select time");
  });

  it("discards an unconfirmed preset and reopens at the committed value", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    render(
      <TimePicker
        locale={enUS}
        hourCycle={24}
        defaultValue={now()}
        onChange={changed}
        presets={[{ label: "Morning", value: may(15, 9) }]}
      />
    );
    await user.click(screen.getByRole("button", { name: "14:30" }));
    await user.click(screen.getByRole("button", { name: "Morning" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(changed).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "14:30" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(changed).toHaveBeenLastCalledWith(now());
  });

  it("supports a controlled wheel dialog, preset callbacks and portal design", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const openChanged = vi.fn();
    const { rerender } = render(
      <TimePicker
        locale={enUS}
        dir="rtl"
        mode="dialog"
        theme="ocean"
        variant="soft"
        motion="none"
        value={null}
        open
        onOpenChange={openChanged}
        onChange={changed}
        nowProvider={now}
        needConfirm={false}
        hourCycle={24}
        timePickerStyle="wheel"
        showSeconds
        secondStep={5}
        presets={[
          { label: "Later", value: (date) => may(date.getDate(), 16, 20, 25) },
          { label: "Too early", value: may(15, 8) },
          { label: "Unavailable", value: may(15, 15) },
          { label: "Invalid", value: new Date(NaN) }
        ]}
        minDate={may(15, 9)}
        maxDate={may(15, 18)}
        disabledTime={(date) => date.getHours() === 15}
      />
    );
    const dialog = screen.getByRole("dialog", { name: "Select time" });
    expect(dialog).toHaveAttribute("dir", "rtl");
    expect(dialog).toHaveAttribute("data-theme", "ocean");
    expect(dialog).toHaveAttribute("data-motion", "none");
    expect(screen.getByRole("button", { name: "25 Sec" })).toBeInTheDocument();
    for (const name of ["Too early", "Unavailable", "Invalid"]) {
      expect(screen.getByRole("button", { name })).toBeDisabled();
    }
    await user.click(screen.getByRole("button", { name: "Later" }));
    expect(changed).toHaveBeenCalledWith(may(15, 16, 20, 25));
    await user.keyboard("{Escape}");
    expect(openChanged).toHaveBeenCalledWith(false);
    expect(dialog).toBeVisible();
    rerender(
      <TimePicker
        locale={enUS}
        hourCycle={24}
        value={may(15, 16, 20, 25)}
        showSeconds
        clearable
        onChange={changed}
      />
    );
    expect(screen.getByRole("button", { name: "16:20:25" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(changed).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("button", { name: "16:20:25" })).toBeVisible();
  });

  it("uses dialog in auto mode on a coarse pointer and checks both states with axe", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn()
      })
    );
    const user = userEvent.setup();
    const { container } = render(
      <TimePicker locale={enUS} mode="auto" hourCycle={24} value={now()} clearable />
    );
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: "14:30" }));
    const dialog = screen.getByRole("dialog", { name: "Select time" });
    expect(dialog).toHaveAttribute("data-slot", "dialog-content");
    await expectNoAxeViolations(dialog);
  });

  it("converts a zoned edit and avoids changing a disabled or read-only picker", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const value = new Date("2026-05-15T00:30:00Z");
    const { rerender } = render(
      <TimePicker
        locale={enUS}
        value={value}
        hourCycle={24}
        hideMinutes
        timeZone="Asia/Seoul"
        needConfirm={false}
        defaultOpen
        onChange={changed}
      />
    );
    await user.click(screen.getByRole("button", { name: "10Hour" }));
    expect(changed).toHaveBeenLastCalledWith(new Date("2026-05-15T01:00:00Z"));
    changed.mockClear();
    rerender(<TimePicker locale={enUS} value={value} disabled clearable onChange={changed} />);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    rerender(<TimePicker locale={enUS} readOnly value={value} clearable onChange={changed} />);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: /AM|PM/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(changed).not.toHaveBeenCalled();
  });

  it("blocks native submission when required and serializes only a committed ISO time", async () => {
    const user = userEvent.setup();
    const submitted = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());
    const { container, rerender } = render(
      <form onSubmit={submitted}>
        <TimePicker locale={enUS} name="time" required />
        <button type="submit">Submit</button>
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(submitted).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Select time" })).toHaveFocus();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(
      <form onSubmit={submitted}>
        <TimePicker locale={enUS} name="time" value={now()} required />
        <button type="submit">Submit</button>
      </form>
    );
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(submitted).toHaveBeenCalledOnce();
    expect(new FormData(form).get("time")).toBe(now().toISOString());
    rerender(
      <form>
        <TimePicker locale={enUS} name="time" value={now()} required disabled />
      </form>
    );
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).has("time")).toBe(false);
  });

  it("renders summary safely when given an invalid timeZone", () => {
    render(<TimePicker locale={enUS} hourCycle={24} value={now()} timeZone="Invalid/Zone" />);
    expect(screen.getByRole("button")).toHaveTextContent("14:30");
  });

  it("resets an uncontrolled value back to defaultValue on form reset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <TimePicker locale={enUS} hourCycle={24} defaultValue={may(15, 9, 30)} />
        <button type="reset">Reset</button>
      </form>
    );
    const trigger = screen.getByRole("button", { name: "09:30" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "16Hour" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(trigger).toHaveTextContent("16:30");

    const form = container.querySelector("form") as HTMLFormElement;
    act(() => {
      form.reset();
    });
    expect(trigger).toHaveTextContent("09:30");
  });

  it("normalizes initial draft minutes in the configured timeZone when hideMinutes is true", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    // 2026-05-15T06:00:00Z is 11:30 in Asia/Kolkata (+05:30).
    const nowProvider = () => new Date("2026-05-15T06:00:00Z");
    render(
      <TimePicker
        locale={enUS}
        hourCycle={24}
        timeZone="Asia/Kolkata"
        hideMinutes
        nowProvider={nowProvider}
        onChange={changed}
      />
    );
    await user.click(screen.getByRole("button", { name: "Select time" }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(changed).toHaveBeenLastCalledWith(new Date("2026-05-15T05:30:00.000Z"));
  });
});

describe("DateTimeMultiplePicker", () => {
  it("toggles calendar days, enforces selection limits and removes chips", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const confirmed = vi.fn();
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={now}
        minSelected={1}
        maxSelected={2}
        onChange={changed}
        onConfirm={confirmed}
      />
    );
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    await user.click(dayButton(15));
    expect(screen.getByRole("button", { name: "Remove May 15, 2026" })).toBeDisabled();
    await user.click(dayButton(15));
    await user.click(dayButton(16));
    await user.click(dayButton(17));
    expect(changed).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole("button", { name: "Remove May 15, 2026" }));
    expect(changed).toHaveBeenLastCalledWith([may(16)]);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(confirmed).toHaveBeenCalledWith([may(16)]);
    expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
  });

  it("disables restricted dates, toggles a selected day off and clears all", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const cancel = vi.fn();
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={now}
        minDate={may(14)}
        maxDate={may(21)}
        disablePast
        disabledDate={(day) => day.getDate() === 17}
        onChange={changed}
        onCancel={cancel}
      />
    );
    expect(dayButton(14)).toBeDisabled();
    expect(dayButton(17)).toBeDisabled();
    expect(dayButton(22)).toBeDisabled();
    await user.click(dayButton(15));
    await user.click(dayButton(15));
    expect(changed).toHaveBeenLastCalledWith([]);
    await user.click(dayButton(16));
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(changed).toHaveBeenLastCalledWith([]);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("sets shared hours and minutes in the configured time zone", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const nowProvider = () => new Date("2026-05-15T05:30:00Z");
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={nowProvider}
        timeZone="Asia/Seoul"
        showTime
        hourCycle={24}
        minuteStep={15}
        onChange={changed}
      />
    );
    await user.click(screen.getByRole("button", { name: "10Hour" }));
    await user.click(dayButton(15));
    await user.click(dayButton(16));
    expect(changed).toHaveBeenLastCalledWith([
      new Date("2026-05-15T01:30:00Z"),
      new Date("2026-05-16T01:30:00Z")
    ]);
    await user.click(screen.getByRole("button", { name: "45Min" }));
    expect(changed).toHaveBeenLastCalledWith([
      new Date("2026-05-15T01:45:00Z"),
      new Date("2026-05-16T01:45:00Z")
    ]);
  });

  it("respects time boundaries when initializing and updating the shared time", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={now}
        showTime
        hourCycle={24}
        minDate={may(15, 16)}
        onChange={changed}
      />
    );
    await user.click(dayButton(15));
    expect(changed).toHaveBeenLastCalledWith([may(15, 16)]);
    expect(screen.getByRole("button", { name: "15Hour" })).toBeDisabled();
  });

  it("supports quick-jump and returns to the days without closing a dialog", async () => {
    const user = userEvent.setup();
    render(
      <DateTimeMultiplePicker locale={enUS} nowProvider={now} defaultOpen mode="dialog" quickJump />
    );
    const dialog = screen.getByRole("dialog", { name: "Select dates" });
    await user.click(within(dialog).getByRole("button", { name: "May 2026" }));
    expect(dialog.querySelector('[data-view="month"]')).toBeVisible();
    await user.keyboard("{Escape}");
    expect(within(dialog).getByRole("grid")).toBeVisible();
    await expectNoAxeViolations(dialog);
  });

  it("uses repeated form values, validates required, and forwards the trigger ref", async () => {
    const user = userEvent.setup();
    const button = createRef<HTMLButtonElement>();
    const submitted = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());
    const { container } = render(
      <form onSubmit={submitted}>
        <DateTimeMultiplePicker
          ref={button}
          name="dates"
          required
          locale={enUS}
          nowProvider={now}
          clearable
          dir="rtl"
          density="compact"
        />
        <button type="submit">Submit</button>
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(submitted).not.toHaveBeenCalled();
    expect(button.current).toHaveFocus();
    expect(button.current).toHaveAttribute("data-density", "compact");
    await user.click(screen.getByRole("button", { name: "Select dates" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("dir", "rtl");
    expect(dialog).toHaveAttribute("data-density", "compact");
    await user.click(dayButton(15));
    await user.click(dayButton(17));
    expect(button.current).toHaveTextContent("2 dates selected");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(new FormData(form).getAll("dates")).toEqual([
      may(15).toISOString(),
      may(17).toISOString()
    ]);
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(submitted).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(new FormData(form).getAll("dates")).toEqual([]);
    act(() => {
      expect(form.checkValidity()).toBe(false);
    });
  });

  it("deduplicates controlled calendar days and keeps selection controlled", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    render(
      <DateTimeMultiplePicker
        locale={enUS}
        nowProvider={now}
        value={[may(15), may(15, 9), new Date(NaN)]}
        defaultOpen
        onChange={changed}
      />
    );
    await user.click(dayButton(16));
    expect(changed).toHaveBeenCalledWith([may(15), may(16)]);
    expect(screen.getByRole("button", { name: "May 15, 2026" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Remove May 16, 2026" })).toBeNull();
  });

  it("supports custom labels, cancel, locked controls and footer visibility", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const changed = vi.fn();
    const labels = {
      selectedCount: (count: number) => `${count} days`,
      dialogTitle: "Work days",
      removeDate: (date: string) => `Delete ${date}`
    };
    function Demo() {
      const [value, setValue] = useState([may(15), may(16)]);
      return (
        <DateTimeMultiplePicker
          locale={enUS}
          value={value}
          onChange={(dates) => {
            changed(dates);
            setValue(dates);
          }}
          labels={labels}
          onCancel={onCancel}
        />
      );
    }
    const { rerender, container } = render(<Demo />);
    await user.click(screen.getByRole("button", { name: "2 days" }));
    const dialog = screen.getByRole("dialog", { name: "Work days" });
    expect(within(dialog).getByRole("button", { name: "Delete May 15, 2026" })).toBeVisible();
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
    rerender(
      <DateTimeMultiplePicker
        locale={enUS}
        defaultOpen
        readOnly
        value={[may(15)]}
        showFooter={false}
        onChange={changed}
      />
    );
    expect(screen.getByRole("button", { name: "Remove May 15, 2026" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Confirm" })).toBeNull();
    expect(changed).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });

  it("keeps a multiple month panel and its date chips accessible", async () => {
    const { container } = render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        value={[may(15), may(16)]}
        numberOfMonths={2}
        showActions={false}
      />
    );
    expect(screen.getAllByRole("grid")).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  it("allows removing an invalid selected date even at minSelected while keeping Confirm disabled", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const confirmed = vi.fn();
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={now}
        defaultValue={[may(10)]}
        minDate={may(14)}
        minSelected={1}
        onChange={changed}
        onConfirm={confirmed}
      />
    );
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    const removeInvalid = screen.getByRole("button", { name: "Remove May 10, 2026" });
    expect(removeInvalid).toBeEnabled();
    await user.click(removeInvalid);
    expect(changed).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    await user.click(dayButton(15));
    expect(changed).toHaveBeenLastCalledWith([may(15)]);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeEnabled();
  });

  it("supports defaultValue and readOnly on standalone DateTimeMultiplePickerPanel", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const confirmed = vi.fn();
    render(
      <DateTimeMultiplePickerPanel
        locale={enUS}
        nowProvider={now}
        defaultValue={[may(15)]}
        readOnly
        onChange={changed}
        onConfirm={confirmed}
      />
    );
    expect(screen.getByRole("button", { name: "Remove May 15, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    await user.click(dayButton(16));
    expect(changed).not.toHaveBeenCalled();
  });

  it("resets uncontrolled DateTimeMultiplePicker value back to defaultValue on form reset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <DateTimeMultiplePicker locale={enUS} nowProvider={now} defaultValue={[may(15)]} />
        <button type="reset">Reset</button>
      </form>
    );
    const trigger = screen.getByRole("button", { name: "May 15, 2026" });
    await user.click(trigger);
    await user.click(dayButton(16));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(trigger).toHaveTextContent("2 dates selected");

    const form = container.querySelector("form") as HTMLFormElement;
    fireEvent.reset(form);
    expect(trigger).toHaveTextContent("May 15, 2026");
  });
});
