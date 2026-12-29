**English** | [한국어](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.ko.md)

# @blueheartsworkshop/date-time-core

A zero-dependency ESM package for building date and time pickers. It provides calendar math, time-zone conversions and a headless `DateTimeController`. Your application renders the controls and handles keyboard navigation, focus and announcements.

```sh
pnpm add @blueheartsworkshop/date-time-core
```

## First operation: browse, edit and confirm

```ts
import { DateTimeController } from "@blueheartsworkshop/date-time-core";

const picker = new DateTimeController({
  value: new Date("2026-05-15T00:30:00Z"),
  timeZone: "Asia/Seoul",
  locale: "en-US",
  hourCycle: 24,
  autoConfirm: false,
  onChange: (value) => console.log("Saved", value?.toISOString() ?? null)
});

function render() {
  const { value, draft } = picker.getState();
  const { caption, weekdays, weeks } = picker.getCalendarGrid();
  console.log(caption, weekdays, value, draft);
  console.table(weeks.map((week) => week.map((day) => (day.inMonth ? day.label : ""))));
}

const unsubscribe = picker.subscribe(render);
render(); // Core subscriptions begin with the next published change.
picker.stepMonth(1);

const day = picker
  .getCalendarGrid()
  .weeks.flat()
  .find((day) => day.inMonth && !day.disabled);
if (day && picker.selectDate(day.date) && picker.setHour(14)) {
  picker.confirm();
} else {
  picker.reset();
}
unsubscribe();
```

A grid contains `caption`, seven `weekdays`, and rows of `weeks`. Each cell supplies `date`, `label`, `ariaLabel`, `inMonth`, `selected`, `today`, `weekend`, and `disabled`. Pass the cell's wall date back to `selectDate`. Use the label for visible text and the full ARIA label for the day control.

## Controller options

All options are optional. Values and bounds represent instants. Calendar days and clock fields use wall time in `timeZone`, or host local time when it is omitted.

| Option                         | Type                                      | Default or effect                                                                                            |
| ------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `value`                        | `Date \| null`                            | Initial committed instant. Missing or invalid dates become `null`. Use `setValue` for later updates.         |
| `locale`                       | `LocaleInput`                             | BCP 47 string or object with optional `code`. Defaults to `en-US` for grid and display formatting.           |
| `calendar`                     | `CalendarSystem`                          | `gregory` by default. Controls calendar labels and month arithmetic.                                         |
| `numerals`                     | `CalendarNumerals`                        | With no override, use the locale's numbering behavior.                                                       |
| `timeZone`                     | `string`                                  | IANA zone such as `Asia/Seoul`.                                                                              |
| `hourCycle`                    | `12 \| 24`                                | Defaults to `12`. Controls display and hour entry.                                                           |
| `granularity`                  | `"day" \| "hour" \| "minute" \| "second"` | Defaults to `minute`. Controls edit normalization and constraint comparisons.                                |
| `minuteStep`, `secondStep`     | `number`                                  | Option-generation hints for adapters. The controller's setters accept individual minute and second values.   |
| `minDate`, `maxDate`           | `Date`                                    | Inclusive bounds at the configured granularity.                                                              |
| `disablePast`, `disableFuture` | `boolean`                                 | Tighten the lower or upper bound to the reference time.                                                      |
| `now`                          | `Date`                                    | Fixed reference for the current time and relative bounds. Defaults to the current clock.                     |
| `disabledDate`                 | `(day: Date) => boolean`                  | Return true to block a wall date. Receives the start of that day.                                            |
| `disabledTime`                 | `(date: Date) => boolean`                 | Return true to block a normalized wall time.                                                                 |
| `disabled`                     | `boolean`                                 | Blocks selection and editing actions, clear and confirm. Hosts can still write values and navigate the view. |
| `autoConfirm`                  | `boolean`                                 | Defaults to `true`. Set to `false` to edit a draft before confirmation.                                      |
| `onChange`                     | `(value: Date \| null) => void`           | Called when a user action changes the committed value.                                                       |

## State and methods

| State field | Type           | Meaning                                                  |
| ----------- | -------------- | -------------------------------------------------------- |
| `value`     | `Date \| null` | Committed instant.                                       |
| `draft`     | `Date \| null` | Instant being edited.                                    |
| `month`     | `Date`         | First day of the visible calendar month, as a wall date. |

Treat snapshots and their dates as read-only. A published change replaces the snapshot. The constructor and `setValue` accept valid host-supplied dates as-is. Validate host values separately when they must satisfy the same policy as edits. Changing options preserves existing values.

| Method                                   | Result and use                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `new DateTimeController(options?)`       | Creates an independent controller.                                                                              |
| `getState()`                             | Returns the current snapshot.                                                                                   |
| `getOptions()`                           | Returns a shallow copy of the options.                                                                          |
| `subscribe(listener)`                    | Observes future snapshots and returns an unsubscribe function.                                                  |
| `setOptions(partial)`                    | Merges options and publishes when they change. A calendar or zone change recalculates the visible month.        |
| `setValue(date)`                         | Replaces committed value and draft silently with respect to `onChange`. Accepts `Date`, `null`, or `undefined`. |
| `selectDate(day)`                        | Applies the wall day while preserving the draft clock, or the reference clock if empty.                         |
| `setHour(hour, meridiem?)`               | Sets the hour in the configured cycle. In 12-hour mode, an omitted meridiem keeps the base period.              |
| `setMinute(minute)`, `setSecond(second)` | Set the corresponding wall clock field. Use second granularity to retain seconds.                               |
| `toggleMeridiem(target?)`                | Sets `"AM"` or `"PM"`, or flips the period when omitted.                                                        |
| `setMonth(date)`, `stepMonth(delta)`     | Show the month containing a wall date or move by calendar months.                                               |
| `clear()`                                | Clears the draft. Also clears the value when auto-confirm is active.                                            |
| `confirm()`                              | Commits a changed draft and fires `onChange`.                                                                   |
| `reset()`                                | Discards the draft and restores the committed value's month if present.                                         |
| `isDateDisabled(day)`                    | Checks a wall calendar day against date-level constraints.                                                      |
| `isTimeDisabled(candidate)`              | Checks an instant against date and time constraints.                                                            |
| `getWallTime()`                          | Returns the draft or current reference time as wall clock fields.                                               |
| `formatValue({ showTimeZone }?)`         | Formats the committed instant with `Intl`. An empty value returns an empty string.                              |
| `getCalendarGrid()`                      | Computes the visible month and marks the draft selection.                                                       |

Date and time edit methods return a boolean. A candidate may clamp to a valid bound on the same wall day. A rejected action returns `false` and preserves the draft.

## Calendars, time zones and formatting

The 15 calendar IDs are `gregory`, `buddhist`, `japanese`, `roc`, `persian`, `islamic-umalqura`, `islamic-civil`, `islamic-tbla`, `islamic-rgsa`, `hebrew`, `chinese`, `dangi`, `indian`, `ethiopic`, and `coptic`.

| Export                                                                                                | Use                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getCalendarMath(calendar)`, `getCalendarDateParts(date, calendar, localeCode?)`                      | Navigate calendar months and extract calendar-specific date fields.                                                                                                                      |
| `buildCalendarLocaleTag(code, calendar?, numerals?)`                                                  | Build the locale tag for an `Intl` formatter.                                                                                                                                            |
| `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDateSegmentOrder`, `getLocaleDefaultNumerals` | Derive presentation settings from a locale.                                                                                                                                              |
| `normalizeLocalizedDigits(text)`                                                                      | Normalize supported localized digits for parsing.                                                                                                                                        |
| `toZonedWallDate(instant, zone)`, `fromZonedWallDate(wall, zone, reference?)`                         | Convert between instants and wall clock fields. A DST gap moves forward by the offset change. In a fold, the reference offset wins when valid, otherwise the earlier occurrence is used. |
| `formatDateTimeDisplay`, `getTimeZoneShortName`                                                       | Format localized UI text and a short zone name.                                                                                                                                          |
| `toDateTimeInputValue`, `parseDateTimeInput`                                                          | Format and parse native-input-style wall-clock strings.                                                                                                                                  |
| `getDateTimeBounds`, `isDateTimeDisabled`                                                             | Resolve effective bounds and check a candidate instant against constraints.                                                                                                              |

Persist an instant with `date.toISOString()`. Persist the IANA zone separately when it matters to the appointment. Use wall date getters for calendar and clock fields.

## SSR

The core imports without browser globals. Create a controller per request or component instance. For consistent server-rendered output, supply the same seeded `value`, `now`, `locale`, and `timeZone` on the server and client and use runtimes with compatible `Intl` data.

## YAML and JSON configuration

Parse a YAML or JSON configuration into a plain object, then pass it to
`validateDateTimePickerSpec` or `resolveDateTimePickerSpec` from
`@blueheartsworkshop/date-time-core/spec`. Use the shipped
[JSON Schema](schema/date-time-picker-spec.schema.json) for editor validation.

```yaml
version: 1
mode: popover
design:
  theme: ocean
labels:
  confirm: Apply
presets:
  - id: tomorrow
    label: Tomorrow morning
    offsetDays: 1
    time: "09:00"
```

The resolver captures the optional reference date or the current time and returns presets
with a `getValue()` method. It applies whole local calendar days, the optional local time,
and elapsed minutes in that order. Invalid input throws `DateTimePickerSpecError` with
field paths in `issues`.
