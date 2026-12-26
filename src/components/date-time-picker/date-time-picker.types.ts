export interface DateTimePickerPreset {
  label: string;
  value: Date | ((now: Date) => Date);
}
