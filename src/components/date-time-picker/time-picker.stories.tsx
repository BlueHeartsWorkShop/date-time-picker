import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { useStoryDateFnsLocale } from "@/stories/i18n";
import { TimePicker } from "./time-picker";

const meta = {
  title: "TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "TimePicker selects a time through popover, dialog, or responsive auto mode. Choose list or wheel controls with `timePickerStyle`; configure hour cycles, minute and second steps, presets, and minDate/maxDate/disabledTime constraints. The picker supports native forms through `name` and `required`, submits an ISO time value, and restores its default value on native form reset."
      }
    }
  },
  args: {
    clearable: true,
    defaultValue: new Date(2026, 4, 15, 14, 30),
    hourCycle: 24
  },
  render: (args) => {
    const locale = useStoryDateFnsLocale();
    return <TimePicker {...args} locale={args.locale ?? locale} />;
  }
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Popover: Story = {};

export const WheelDialog: Story = {
  args: {
    mode: "dialog",
    timePickerStyle: "wheel",
    showSeconds: true,
    minuteStep: 5,
    secondStep: 5,
    presets: [
      { label: "09:00", value: new Date(2026, 4, 15, 9) },
      { label: "18:00", value: new Date(2026, 4, 15, 18) }
    ]
  }
};

export const ImmediateAuto: Story = {
  args: { mode: "auto", needConfirm: false, hourCycle: 12, hideMinutes: true }
};

export const TwelveHourWithSeconds: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A 12-hour clock with second precision. Minute values advance in five-minute increments, seconds in ten-second increments, and the preset buttons provide useful starting times."
      }
    }
  },
  args: {
    hourCycle: 12,
    showSeconds: true,
    minuteStep: 5,
    secondStep: 10,
    presets: [
      { label: "Morning · 9:00", value: new Date(2026, 4, 15, 9) },
      { label: "Lunch · 12:30", value: new Date(2026, 4, 15, 12, 30) },
      { label: "Evening · 6:00", value: new Date(2026, 4, 15, 18) }
    ]
  }
};

export const BusinessHoursConstraints: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Only times from 09:00 through 17:30 are selectable. The boundary dates show the supported outer range; disabledTime applies the business-hours rule to each candidate time."
      }
    }
  },
  args: {
    defaultValue: new Date(2026, 4, 15, 10),
    minDate: new Date(2026, 4, 15, 9),
    maxDate: new Date(2026, 4, 15, 17, 30),
    disabledTime: (date) => {
      const minutes = date.getHours() * 60 + date.getMinutes();
      return minutes < 9 * 60 || minutes > 17 * 60 + 30;
    }
  }
};

function WheelWithSidebarPresetsExample() {
  const [value, setValue] = React.useState<Date | null>(new Date(2026, 4, 15, 12));
  const presets = [
    { label: "Start of day", value: new Date(2026, 4, 15, 9) },
    { label: "Midday", value: new Date(2026, 4, 15, 12) },
    { label: "End of day", value: new Date(2026, 4, 15, 17, 30) }
  ];
  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row">
      <aside aria-label="Common times" className="flex flex-col gap-2 sm:min-w-36">
        <span className="text-sm font-medium">Common times</span>
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="rounded-md border px-3 py-2 text-left text-sm"
            onClick={() => setValue(preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </aside>
      <TimePicker
        value={value}
        onChange={setValue}
        timePickerStyle="wheel"
        theme="ocean"
        variant="soft"
        presets={presets}
      />
    </div>
  );
}

export const WheelWithSidebarPresets: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A wheel selector with a custom sidebar of common times, styled with the ocean theme and soft variant. TimePicker's own presets remain available in the picker; the adjacent buttons make the common choices visible beside the controls."
      }
    }
  },
  render: () => <WheelWithSidebarPresetsExample />
};

function NativeFormExample() {
  const [submitted, setSubmitted] = React.useState("");
  return (
    <form
      className="flex max-w-sm flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("meetingTime") ?? "(missing)"));
      }}
      onReset={() => setSubmitted("")}
    >
      <label htmlFor="meeting-time">Meeting time</label>
      <TimePicker
        id="meeting-time"
        name="meetingTime"
        required
        defaultValue={new Date(2026, 4, 15, 14, 30)}
        hourCycle={12}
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
        {submitted
          ? `Submitted meetingTime: ${submitted}`
          : "Submit to preview the native form value."}
      </output>
    </form>
  );
}

export const NativeFormIntegration: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Connect a visible label to the picker with htmlFor/id. The required picker participates in browser validation and contributes its named hidden value to FormData; the native reset button restores the initial time."
      }
    }
  },
  render: () => <NativeFormExample />
};

function DisabledAndReadOnlyExample() {
  const [value, setValue] = React.useState<Date | null>(new Date(2026, 4, 15, 14, 30));
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Unavailable time</span>
        <TimePicker disabled defaultValue={new Date(2026, 4, 15, 9)} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Controlled, read-only value</span>
        <TimePicker value={value} onChange={setValue} readOnly clearable />
        <output aria-live="polite" className="text-sm text-muted-foreground">
          Selected value: {value?.toLocaleTimeString() ?? "None"}
        </output>
        <button
          type="button"
          className="self-start rounded-md border px-3 py-2 text-sm"
          onClick={() => setValue(null)}
        >
          Clear controlled value
        </button>
      </div>
    </div>
  );
}

export const DisabledAndReadOnly: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Compare a disabled picker with a read-only controlled picker. The separate clear action demonstrates a controlled null value and updates the live value readout."
      }
    }
  },
  render: () => <DisabledAndReadOnlyExample />
};
