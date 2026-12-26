import type { Meta, StoryObj } from "@storybook/react-vite";
import { useStoryDateFnsLocale } from "@/stories/i18n";
import { DateTimeMultiplePicker } from "./date-time-multiple-picker";

const meta = {
  title: "DateTimeMultiplePicker",
  component: DateTimeMultiplePicker,
  tags: ["autodocs"],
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
