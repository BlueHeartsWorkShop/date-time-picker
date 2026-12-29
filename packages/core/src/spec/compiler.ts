import type { pickerModes, ResolvedDateTimePreset } from "./types.js";
import { validateDateTimePickerSpec } from "./validator.js";

/** Captures the reference time once and returns an independent Date on each preset read. */
export function resolveDateTimePickerSpec(input: unknown, referenceDate?: Date) {
  const { mode, presets, ...spec } = validateDateTimePickerSpec(input);
  const referenceTime = (referenceDate ?? new Date()).getTime();

  return {
    ...spec,
    ...(mode === undefined ? {} : { mode: mode as (typeof pickerModes)[number] }),
    presets: (presets ?? []).map(
      ({ id, label, offsetDays, time, offsetMinutes }): ResolvedDateTimePreset => {
        const date = new Date(referenceTime);
        const days = Math.trunc(offsetDays ?? 0);
        if (days !== 0) date.setDate(date.getDate() + days);
        if (time !== undefined) {
          const [hours = 0, minutes = 0, seconds = 0] = time.split(":").map(Number);
          date.setHours(hours, minutes, seconds, 0);
        }
        const timestamp = date.getTime() + (offsetMinutes ?? 0) * 60_000;
        return { id, label, getValue: () => new Date(timestamp) };
      }
    )
  };
}
