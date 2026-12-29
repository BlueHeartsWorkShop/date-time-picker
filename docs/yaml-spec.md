[한국어](./yaml-spec.ko.md)

# Declarative YAML / JSON Spec

**1. Save `src/picker.yaml` next to your component → 2. `<DateTimePicker spec={pickerYaml} />` (zero extra deps)**

Use `@blueheartsworkshop/date-time-core/spec` (also re-exported from `@blueheartsworkshop/date-time-picker`) to define overlay mode, design tokens, localized label overrides, and relative presets in a single YAML file. A zero-dependency YAML parser is built in — pass the raw YAML string straight to `spec`, `parseDateTimePickerYaml`, `validateDateTimePickerSpec`, or `resolveDateTimePickerSpec`.

```tsx
import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import pickerYaml from "./picker.yaml?raw";

export function AppointmentPicker() {
  return <DateTimePicker spec={pickerYaml} />;
}
```

## Exports

Import from either subpath:

```ts
// Core (zero-dependency, works in Node / Vue / Svelte / WC / React)
import {
  type DateTimeDesignSpec,
  type DateTimePickerSpec,
  DateTimePickerSpecError,
  type DateTimePresetSpec,
  parseDateTimePickerYaml,
  type ResolvedDateTimePreset,
  resolveDateTimePickerSpec,
  type SpecValidationIssue,
  validateDateTimePickerSpec
} from "@blueheartsworkshop/date-time-core/spec";

// React package (re-exports the same spec helpers)
import {
  DateTimePicker,
  DateTimePickerSpecError,
  parseDateTimePickerYaml,
  resolveDateTimePickerSpec,
  validateDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";
```

| Export                       | Signature                                                                    | Purpose                                                                                                                       |
| ---------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `parseDateTimePickerYaml`    | `(yaml: string) => DateTimePickerSpec`                                       | Parses and validates a raw YAML string with the built-in zero-dependency parser, or throws `DateTimePickerSpecError`.         |
| `validateDateTimePickerSpec` | `(input: unknown) => DateTimePickerSpec`                                     | Validates a raw YAML string or plain object and returns a normalized copy, or throws `DateTimePickerSpecError`.               |
| `resolveDateTimePickerSpec`  | `(input: unknown, referenceDate?: Date) => { ...spec, mode?, presets }`      | Parses (if string), validates, and compiles relative `presets` into `{ id, label, getValue: () => Date }[]`.                  |
| `DateTimePickerSpecError`    | `class extends Error { readonly issues: readonly SpecValidationIssue[] }`    | Thrown on parse or validation failure with every problem recorded in `issues`.                                                |
| `DateTimePickerSpec`         | `interface`                                                                  | Top-level serializable spec type.                                                                                             |
| `DateTimeDesignSpec`         | `type`                                                                       | Design token options (`variant`, `size`, `radius`, `density`, `theme`, `headerVariant`, `dayShape`, `motion`, `orientation`). |
| `DateTimePresetSpec`         | `interface`                                                                  | Raw relative preset entry (`id`, `label`, `offsetDays?`, `offsetMinutes?`, `time?`).                                          |
| `ResolvedDateTimePreset`     | `{ id: string; label: string; getValue: () => Date }`                        | Compiled preset returning an independent `Date` instance on each call.                                                        |
| `SpecValidationIssue`        | `{ readonly path: string; readonly code: string; readonly message: string }` | Individual validation issue entry.                                                                                            |

## Example YAML

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
version: 1
mode: popover
design:
  variant: soft
  size: md
  radius: lg
  density: compact
  theme: ocean
  headerVariant: subtle
  dayShape: rounded
  motion: spring
  orientation: horizontal
labels:
  confirm: Apply
  cancel: Dismiss
presets:
  - id: tomorrow-morning
    label: Tomorrow morning
    offsetDays: 1
    time: "09:00"
  - id: plus-30m
    label: In 30 minutes
    offsetMinutes: 30
```

Quote `time` values in YAML (such as `"09:00"`) so YAML parsers preserve them as strings instead of sexagesimal numbers.

## Loading, Validating, and Resolving

### 1-prop usage (recommended)

Pass a raw YAML string (or spec object) directly to `spec`. Explicit props override matching fields from `spec`:

```tsx
import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import pickerYaml from "./picker.yaml?raw";

export function ConfiguredPicker() {
  return <DateTimePicker spec={pickerYaml} theme="rose" />;
}
```

### Manual resolution with error handling

```tsx
import {
  DateTimePicker,
  DateTimePickerSpecError,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";

export function ConfiguredPicker({ yamlText }: { yamlText: string }) {
  try {
    const { mode, design, labels, presets } = resolveDateTimePickerSpec(yamlText);

    return (
      <DateTimePicker
        mode={mode}
        {...design}
        labels={labels}
        presets={presets.map(({ label, getValue }) => ({ label, value: getValue }))}
      />
    );
  } catch (error) {
    if (error instanceof DateTimePickerSpecError) {
      for (const issue of error.issues) {
        console.error(`${issue.path} [${issue.code}]: ${issue.message}`);
      }
    }
    throw error;
  }
}
```

### How Relative Presets Are Evaluated

`resolveDateTimePickerSpec(input, referenceDate)` captures `referenceDate ?? new Date()` once at resolution time. For each preset it applies:

1. `offsetDays`: whole local calendar days (`Math.trunc(offsetDays ?? 0)`, fractional parts discarded) via `date.setDate(...)`.
2. `time`: optional local 24-hour `HH:mm` or `HH:mm:ss` via `date.setHours(hours, minutes, seconds, 0)`.
3. `offsetMinutes`: elapsed minutes (`(offsetMinutes ?? 0) * 60_000`) added to the resulting timestamp.

Calling `preset.getValue()` always returns a fresh `new Date(timestamp)` copy so caller mutations never corrupt the resolved preset.

## Schema Reference

The JSON Schema (Draft 2020-12) is shipped in `@blueheartsworkshop/date-time-core` at:

```
packages/core/schema/date-time-picker-spec.schema.json
```

All top-level properties are optional (`required` is empty) and `additionalProperties` is `false`.

| Key       | Type / Allowed Values             | Description                                                        |
| --------- | --------------------------------- | ------------------------------------------------------------------ |
| `version` | `1`                               | Optional spec version literal.                                     |
| `mode`    | `"popover" \| "dialog" \| "auto"` | Overlay display mode.                                              |
| `design`  | `DateTimeDesignSpec`              | Visual and layout design options.                                  |
| `labels`  | `Record<string, string>`          | Label overrides (rejects `__proto__`, `constructor`, `prototype`). |
| `presets` | `DateTimePresetSpec[]`            | Relative date-time presets with unique non-empty `id` values.      |

### `design` options

| Key             | Allowed Values                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `variant`       | `"default" \| "minimal" \| "soft" \| "outline" \| "glass"`                                                          |
| `size`          | `"sm" \| "md" \| "lg"`                                                                                              |
| `radius`        | `"none" \| "sm" \| "md" \| "lg" \| "xl"`                                                                            |
| `density`       | `"default" \| "compact"`                                                                                            |
| `theme`         | `"neutral" \| "ocean" \| "emerald" \| "amber" \| "rose" \| "violet" \| "teal" \| "slate" \| "sunset" \| "midnight"` |
| `headerVariant` | `"solid" \| "subtle" \| "none"`                                                                                     |
| `dayShape`      | `"rounded" \| "circle" \| "square"`                                                                                 |
| `motion`        | `"default" \| "spring" \| "subtle" \| "none"`                                                                       |
| `orientation`   | `"horizontal" \| "vertical"`                                                                                        |

### `preset` fields

| Key             | Required | Type / Constraints                                                                         |
| --------------- | -------- | ------------------------------------------------------------------------------------------ |
| `id`            | Yes      | Non-empty string matching `\S` (unique across `presets`)                                   |
| `label`         | Yes      | Non-empty string matching `\S`                                                             |
| `offsetDays`    | No       | Finite number (local calendar days; fractional parts truncated)                            |
| `time`          | No       | 24-hour string matching `^(?:[01]\d\|2[0-3]):[0-5]\d(?::[0-5]\d)?$` (`HH:mm` / `HH:mm:ss`) |
| `offsetMinutes` | No       | Finite number (elapsed minutes applied after day offset and local time)                    |

## Runtime Validation Checks

`validateDateTimePickerSpec` collects every issue into `DateTimePickerSpecError.issues` and rejects:

- Non-plain objects and sparse preset arrays (`invalid_type`, `invalid_array`)
- Prototype pollution keys (`__proto__`, `constructor`, `prototype`) (`unsafe_key`)
- Unknown keys at top level, in `design`, or in `presets` (`unknown_key`)
- Non-data (accessor) properties (`invalid_property`)
- Invalid `version`, `mode`, or `design.*` enum values (`invalid_version`, `invalid_option`)
- Blank/missing or duplicate preset `id` (`invalid_id`, `duplicate_id`) and blank/missing `label` (`invalid_label`)
- Non-finite `offsetDays` / `offsetMinutes` (`invalid_offset`)
- Malformed `time` strings (`invalid_time`)

## IDE Autocomplete

Point VS Code's YAML extension (or any `yaml-language-server` client) at the packaged schema:

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
```
