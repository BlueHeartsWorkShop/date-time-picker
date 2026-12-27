import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { useStoryDateFnsLocale } from "@/stories/i18n";
import { DateTimeMultiplePicker, DateTimeMultiplePickerPanel } from "./date-time-multiple-picker";

const meta = {
  title: "DateTimeMultiplePicker",
  component: DateTimeMultiplePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "DateTimeMultiplePicker selects several dates in an overlay, while DateTimeMultiplePickerPanel renders the calendar inline. `minSelected` and `maxSelected` bound the selection, removable chips show chosen dates, and optional `showTime` applies a shared time to all dates. Set `name` to submit one hidden form input per selected date; `required` participates in native validation, and native reset restores the initial selection."
      }
    }
  },
  args: {
    defaultValue: [new Date(2026, 4, 15), new Date(2026, 4, 19)],
    clearable: true,
    maxSelected: 4,
    quickJump: true
  },
  render: (args) => {
    const locale = useStoryDateFnsLocale();
    return <DateTimeMultiplePicker {...args} locale={args.locale ?? locale} />;
  }
} satisfies Meta<typeof DateTimeMultiplePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Popover: Story = {};

export const SharedTime: Story = {
  args: {
    mode: "dialog",
    showTime: true,
    hourCycle: 24,
    minuteStep: 15,
    minSelected: 1,
    timePickerStyle: "wheel"
  }
};

function SelectionBoundsExample() {
  const [dates, setDates] = React.useState<Date[]>([new Date(2026, 4, 15), new Date(2026, 4, 19)]);
  return (
    <div className="flex flex-col items-start gap-2">
      <DateTimeMultiplePicker
        value={dates}
        onChange={setDates}
        minSelected={2}
        maxSelected={5}
        quickJump
      />
      <output aria-live="polite" className="text-sm text-muted-foreground">
        {dates.length} selected · choose between 2 and 5 dates
      </output>
    </div>
  );
}

export const MinMaxSelectionBounds: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The controlled selection starts at the minimum of two dates and stops accepting additions at five. The live count tracks changes, and selected chips remain removable while the minimum is respected."
      }
    }
  },
  render: () => <SelectionBoundsExample />
};

export const DisabledWeekendsAndBounds: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Limit the calendar to May 1–31, 2026, and disable Saturday and Sunday. Dates outside the inclusive boundaries and weekend dates cannot be selected."
      }
    }
  },
  args: {
    defaultValue: [new Date(2026, 4, 15), new Date(2026, 4, 19)],
    minDate: new Date(2026, 4, 1),
    maxDate: new Date(2026, 4, 31),
    disabledDate: (date) => date.getDay() === 0 || date.getDay() === 6
  }
};

function InlinePanelExample() {
  const [dates, setDates] = React.useState<Date[]>([new Date(2026, 4, 15), new Date(2026, 4, 19)]);
  const locale = useStoryDateFnsLocale();
  return (
    <div className="flex max-w-fit flex-col gap-3">
      <DateTimeMultiplePickerPanel
        value={dates}
        onChange={setDates}
        locale={locale}
        quickJump
        minSelected={1}
        maxSelected={6}
      />
      <div className="text-sm">
        <p className="font-medium">Selected dates ({dates.length})</p>
        {dates.length > 0 ? (
          <ul className="list-inside list-disc text-muted-foreground">
            {dates.map((date) => (
              <li key={date.getTime()}>{date.toLocaleDateString()}</li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No dates selected</p>
        )}
      </div>
    </div>
  );
}

export const InlinePanel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Render DateTimeMultiplePickerPanel directly without an overlay for an always-visible calendar. Quick jump stays available, while the external live list mirrors the controlled selected dates."
      }
    }
  },
  render: () => <InlinePanelExample />
};

function NativeFormMultipleInputsExample() {
  const [submitted, setSubmitted] = React.useState<string[]>([]);
  return (
    <form
      className="flex max-w-sm flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll("availableDates").map(String));
      }}
      onReset={() => setSubmitted([])}
    >
      <label htmlFor="available-dates">Available dates</label>
      <DateTimeMultiplePicker
        id="available-dates"
        name="availableDates"
        required
        defaultValue={[new Date(2026, 4, 15), new Date(2026, 4, 19)]}
        minSelected={1}
      />
      <div className="flex gap-2">
        <button type="submit" className="rounded-md border px-3 py-2 text-sm">
          Submit
        </button>
        <button type="reset" className="rounded-md border px-3 py-2 text-sm">
          Reset
        </button>
      </div>
      <output aria-live="polite" className="text-sm text-muted-foreground">
        {submitted.length > 0
          ? `FormData.getAll("availableDates"): ${submitted.join(", ")}`
          : "Submit to preview the repeated native form values."}
      </output>
    </form>
  );
}

export const NativeFormMultipleInputs: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Each chosen date contributes a hidden input with the same name. Submit reads all values with FormData.getAll, required enforces at least one selection, and native reset restores the original two dates."
      }
    }
  },
  render: () => <NativeFormMultipleInputsExample />
};

export const ThemedGlassDialog: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A violet glass dialog with a shared 12-hour time control. Quick jump offers a fast calendar navigation path while the same chosen time applies across the selected dates."
      }
    }
  },
  args: {
    mode: "dialog",
    theme: "violet",
    variant: "glass",
    showTime: true,
    hourCycle: 12,
    quickJump: true
  }
};
