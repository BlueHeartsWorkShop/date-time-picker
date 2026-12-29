import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DateTimePicker } from "@/components/date-time-picker";

afterEach(cleanup);

const pickerYaml = `
version: 1
mode: dialog
design:
  theme: ocean
  density: compact
  motion: spring
labels:
  confirm: Apply YAML
  dialogTitle: Schedule from YAML
presets:
  - id: tomorrow
    label: Tomorrow 9am
    offsetDays: 1
    time: "09:00"
`;

describe("DateTimePicker 1-prop spec support", () => {
  it("applies mode, design, labels, and presets directly from a raw YAML string", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const now = new Date(2026, 4, 15, 10, 0);

    const { container } = render(
      <DateTimePicker spec={pickerYaml} nowProvider={() => now} onChange={onChange} />
    );

    const root = container.querySelector('[data-slot="date-time-picker"]');
    expect(root).toHaveAttribute("data-theme", "ocean");
    expect(root).toHaveAttribute("data-density", "compact");
    expect(root).toHaveAttribute("data-motion", "spring");

    await user.click(screen.getByRole("button"));

    expect(document.querySelector('[data-slot="dialog-content"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tomorrow 9am" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply YAML" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tomorrow 9am" }));
    await user.click(screen.getByRole("button", { name: "Apply YAML" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toEqual(new Date(2026, 4, 16, 9, 0));
  });

  it("lets explicit props override spec fields", async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DateTimePicker
        spec={pickerYaml}
        mode="popover"
        theme="rose"
        labels={{ confirm: "Override Apply" }}
        presets={[{ label: "Custom Preset", value: () => new Date(2026, 4, 20, 12, 0) }]}
      />
    );

    const root = container.querySelector('[data-slot="date-time-picker"]');
    expect(root).toHaveAttribute("data-theme", "rose");
    expect(root).toHaveAttribute("data-density", "compact");

    await user.click(screen.getByRole("button"));

    expect(document.querySelector('[data-slot="dialog-content"]')).not.toBeInTheDocument();
    expect(document.querySelector('[data-slot="popover-content"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Custom Preset" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tomorrow 9am" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Override Apply" })).toBeInTheDocument();
  });
});
