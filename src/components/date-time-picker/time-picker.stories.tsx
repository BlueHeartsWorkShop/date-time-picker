import type { Meta, StoryObj } from "@storybook/react-vite";
import { useStoryDateFnsLocale } from "@/stories/i18n";
import { TimePicker } from "./time-picker";

const meta = {
  title: "TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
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
