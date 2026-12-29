import type { DocSlug, Lang } from "./router";

export type DocBlock =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: readonly string[] }
  | { kind: "code"; title?: string; code: string }
  | {
      kind: "table";
      headers: readonly string[];
      rows: readonly (readonly string[])[];
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: readonly DocBlock[];
}

export interface DocContent {
  title: string;
  summary: string;
  sections: readonly DocSection[];
}

const enDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "Component API",
    summary:
      "Props, locale-aware defaults, keyboard behavior, and pure date-time helper exports included in @blueheartsworkshop/date-time-picker.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "Top-level overlay picker supporting floating `Popover`, centered `Dialog`, and trigger-less externally controlled modals (`hideTrigger`)."
          },
          {
            kind: "table",
            headers: ["Prop", "Type", "Default", "Description"],
            rows: [
              [
                "value / defaultValue",
                "Date | null",
                "null",
                "Controlled or uncontrolled selected timestamp."
              ],
              [
                "onChange",
                "(date: Date | null) => void",
                "-",
                "Called on Confirm or when the clear button resets to `null`."
              ],
              [
                "mode",
                '"popover" | "dialog" | "auto"',
                '"popover"',
                "Overlay surface; `auto` switches between Popover (desktop) and Dialog (mobile/touch) via `desktopModeMediaQuery`."
              ],
              [
                "open / defaultOpen",
                "boolean",
                "false",
                "Controlled or uncontrolled overlay open state."
              ],
              [
                "onOpenChange / onClose",
                "callbacks",
                "-",
                "Invoked when open state changes or the overlay closes."
              ],
              ["hourCycle", "12 | 24", "12", "12-hour cycle with AM/PM toggle or 24-hour cycle."],
              [
                "minuteStep / secondStep",
                "number",
                "1",
                "Minute/second interval (clamped integer between 1 and 30)."
              ],
              [
                "granularity / showSeconds",
                '"day" | "hour" | "minute" | "second" / boolean',
                '"minute" / false',
                "Smallest selectable unit; `showSeconds` enables 3-column HH:mm:ss selection."
              ],
              [
                "locale",
                "Locale",
                "ko",
                "`date-fns` locale; automatically selects matching date format, dropdowns, placeholder, and labels."
              ],
              [
                "dir",
                '"ltr" | "rtl"',
                "from locale",
                "Text direction; forwarded to the trigger, Radix portals, and `DirectionProvider`."
              ],
              [
                "calendar",
                "CalendarSystem",
                '"gregory"',
                "One of 15 calendar systems for the calendar panel and the date segments of `editableTrigger`."
              ],
              [
                "numerals",
                "CalendarNumerals",
                "-",
                "Digit system (`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec`, ...) for calendar and formatted date text."
              ],
              [
                "showWeekNumber / ISOWeek",
                "boolean",
                "false",
                "Week number column; `ISOWeek` switches to ISO 8601 weeks starting on Monday."
              ],
              [
                "weekendDays",
                "readonly number[]",
                "from locale",
                "Days (`0` = Sunday) marked with `data-weekend`."
              ],
              [
                "dateOrder",
                '"ymd" | "mdy" | "dmy" | "auto"',
                '"ymd"',
                "Segment order of the `editableTrigger` / `DateTimeField` input; `auto` follows the locale."
              ],
              [
                "displayFormat",
                "string",
                "auto",
                "Custom `date-fns` format string for trigger and panel summary."
              ],
              [
                "timeZone / showTimeZone",
                "string / boolean",
                "- / false",
                "Zero-dependency IANA timezone conversion (`Intl.DateTimeFormat`) and badge display."
              ],
              [
                "placeholder",
                "string",
                "auto by locale",
                "Trigger text shown when value is `null`."
              ],
              [
                "clearable",
                "boolean",
                "false",
                "Displays a clear (`X`) button and enables `Backspace`/`Delete` clear."
              ],
              [
                "editableTrigger",
                "boolean",
                "false",
                "Renders an inline segmented `DateTimeField` with a calendar button and passes through `calendar`."
              ],
              [
                "needConfirm",
                "boolean",
                "true",
                "When `false`, emits `onChange` immediately and hides Cancel/Confirm buttons. Passing `true` explicitly makes the `editableTrigger` field read-only."
              ],
              [
                "presets",
                "DateTimePickerPreset[]",
                "-",
                'Quick selection buttons rendered above the footer (or in a sidebar when `presetLayout="sidebar"`).'
              ],
              [
                "presetLayout",
                '"row" | "sidebar"',
                '"row"',
                "Places presets as a horizontal row or a vertical sidebar; pair with `createDefaultDateTimePresets(locale?, timeZone?)`."
              ],
              [
                "quickJump",
                "boolean",
                "false",
                "Enables `day -> month -> year (12-year decade grid)` quick-jump navigation across all 15 calendar systems; see `keepOverlayOpenForQuickJump`."
              ],
              [
                "timePickerStyle",
                '"list" | "wheel"',
                '"list"',
                "Renders scrollable columns (`list`) or scroll-snap mobile wheel columns (`wheel`) with `Home`/`End` keyboard support."
              ],
              [
                "id / name / required / readOnly",
                "form props",
                "-",
                "`<label htmlFor>` association (first segment with `editableTrigger`), form value under `name`, native `required` / `disabled` validation, and read-only guard."
              ],
              [
                "aria-invalid / aria-describedby",
                "ARIA props",
                "-",
                "Validation state and description wiring on the trigger/field."
              ],
              ["disabled", "boolean", "false", "Disables trigger and clear button interactions."],
              [
                "hideTrigger",
                "boolean",
                "false",
                "Hides the built-in trigger button for external modal control."
              ],
              [
                "minDate / maxDate / disablePast / disableFuture",
                "Date / boolean",
                "-",
                "Inclusive date/time bounds, enforced for typed input, day clicks, Now, Confirm, and presets."
              ],
              [
                "weekStartsOn / numberOfMonths",
                "0..6 / number",
                "locale / 1",
                "Passed through to `react-day-picker` v10."
              ],
              [
                "disabledDate / disabledTime",
                "(date: Date) => boolean",
                "-",
                "Custom predicates to disable calendar days or specific hours/minutes."
              ],
              [
                "components",
                "{ DayButton, Header, Footer, TriggerIcon, ClearIcon }",
                "-",
                "Custom slot components replacing day cells, header, footer, trigger icon, or clear icon."
              ],
              [
                "labels",
                "DateTimePickerLabels",
                "auto by locale",
                "Override button, field, `am`/`pm`, `second`, clear, and accessible dialog labels."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "Injectable clock for deterministic Now behavior and tests."
              ],
              [
                "theme",
                '"neutral" | "ocean" | "emerald" | "amber" | "rose" | "violet" | "teal" | "slate" | "sunset" | "midnight"',
                '"neutral"',
                "10 built-in OKLCH presets forwarded to Radix portals."
              ],
              [
                "variant",
                '"default" | "minimal" | "soft" | "outline" | "glass"',
                '"default"',
                "Appearance variant forwarded to Radix portals."
              ],
              [
                "headerVariant / dayShape / orientation",
                "design axes",
                "solid / rounded / horizontal",
                "Controls header style (`solid | subtle | none`), cell shape (`rounded | circle | square`), and layout direction."
              ],
              [
                "size / radius / density",
                "design axes",
                "md / md / default",
                "Sizing scale (`sm | md | lg`), radius preset (`none..xl`), and compact density."
              ],
              [
                "motion",
                '"default" | "spring" | "subtle" | "none"',
                '"default"',
                "Motion preset for overlays, month transitions, and micro-interactions, forwarded to Radix portals."
              ],
              [
                "style",
                "CSSProperties",
                "-",
                "Inline styles including `--dtp-*` variables, forwarded to portals."
              ],
              [
                "classNames",
                "DateTimePickerClassNames",
                "-",
                "Fine-grained slot class overrides (`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`)."
              ]
            ]
          }
        ]
      },
      {
        id: "range-and-forms",
        heading: "Ranges, forms & server code",
        blocks: [
          {
            kind: "ul",
            items: [
              "`DateTimeRangePicker` checks both endpoints against the constraints. Add `excludeDisabled` (default `false`) to also reject ranges that span a `disabledDate` day.",
              "Start/End are WAI-ARIA tabs (`ArrowLeft`, `ArrowRight`, `Home`, `End`), and the range summary is announced politely.",
              "`required` and `disabled` take part in native form validation; a range submits `<name>From` and `<name>To` as ISO strings.",
              "React 18 and 19 are supported. The main entry is `'use client'`; server code imports helpers from `@blueheartsworkshop/date-time-picker/utils`."
            ]
          },
          {
            kind: "code",
            title: "BookingForm.tsx",
            code: `<form>
  <label htmlFor="appointment">Appointment</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />

  <DateTimeRangePicker
    name="stay"
    disabledDate={date => date.getDay() === 0}
    excludeDisabled
  />
  <button type="submit">Save</button>
</form>`
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel, TimePicker, DateTimeMultiplePicker & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: 'Use `DateTimePickerPanel` to embed the calendar and time selector inline without an overlay, `TimePickerPanel` for inline time selection, `TimePicker` for standalone time-only overlays, and `DateTimeMultiplePicker` / `DateTimeMultiplePickerPanel` for multi-date selection with `minSelected`/`maxSelected`, removable chips, optional shared `showTime`, `quickJump`, and `timePickerStyle="wheel"`.'
          },
          {
            kind: "ul",
            items: [
              "`createDefaultDateTimePresets(locale?, timeZone?)`: returns localized quick-selection presets for single pickers.",
              "`keepOverlayOpenForQuickJump`: helper to prevent premature overlay dismissal during quick-jump selection.",
              "Workspace packages: `@blueheartsworkshop/date-time-core` (zero-dependency domain engine & `DateTimeController`), `@blueheartsworkshop/date-time-picker-wc` (Web Components), `@blueheartsworkshop/date-time-picker-vue` (Vue 3), and `@blueheartsworkshop/date-time-picker-svelte` (Svelte 4/5)."
            ]
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheartsworkshop/date-time-picker";
import { enUS } from "date-fns/locale";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  locale={enUS}
  theme="emerald"
  density="compact"
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} locale={enUS} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "calendar-systems",
        heading: "15 calendar systems",
        blocks: [
          {
            kind: "p",
            text: "Pass `calendar` to a date picker or calendar panel. Conversion relies on the runtime's `Intl` (ICU) data, so no extra dependency is installed. The selected value is always a native `Date`."
          },
          {
            kind: "table",
            headers: ["calendar", "Name", "Months & years"],
            rows: [
              ["gregory", "Gregorian", "Default."],
              ["buddhist", "Thai Buddhist", "Gregorian months, Buddhist Era years."],
              ["japanese", "Japanese era", "Gregorian months, era names such as Reiwa."],
              ["roc", "Republic of China (Minguo)", "Gregorian months, Minguo years."],
              ["persian", "Persian (Solar Hijri)", "Native solar months."],
              ["islamic-umalqura", "Islamic Umm al-Qura", "Native lunar months."],
              ["islamic-civil", "Islamic civil (tabular)", "Native lunar months."],
              ["islamic-tbla", "Islamic tabular (astronomical)", "Native lunar months."],
              ["islamic-rgsa", "Islamic (Saudi sighting)", "Native lunar months."],
              ["hebrew", "Hebrew", "Native lunisolar months, including leap months."],
              ["chinese", "Chinese", "Native lunisolar months."],
              ["dangi", "Korean Dangi", "Native lunisolar months."],
              ["indian", "Indian National (Saka)", "Native solar months."],
              ["ethiopic", "Ethiopic", "13 native months."],
              ["coptic", "Coptic", "13 native months."]
            ]
          },
          {
            kind: "p",
            text: "Custom `displayFormat` strings format Gregorian dates with Latin digits. Numeric time inputs and time columns also display Latin digits."
          },
          {
            kind: "code",
            title: "PersianPicker.tsx",
            code: `import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import { faIR } from "date-fns/locale";

<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />`
          }
        ]
      },
      {
        id: "date-time-field",
        heading: "DateTimeField",
        blocks: [
          {
            kind: "p",
            text: '`DateTimeField` and `DateTimePicker` with `editableTrigger` support all 15 `CalendarSystem` values through `calendar` (default `"gregory"`). Date segments adapt their year width and month and day limits, including month 13 in the Ethiopic and Coptic calendars. Japanese dates show an era badge such as Reiwa. Segments accept localized digits and display Latin digits. Typed digits stay a draft until the segment is full or you press `Enter`, move with `ArrowLeft`/`ArrowRight`, or blur; `Escape` cancels. Chinese and Dangi leap months get a badge, and pre-1912 ROC years show B.R.O.C. Values are native `Date` objects.'
          },
          {
            kind: "table",
            headers: ["Prop", "Type", "Default", "Description"],
            rows: [
              [
                "calendar",
                "CalendarSystem",
                '"gregory"',
                "Calendar used to display and edit the year, month, and day segments."
              ]
            ]
          },
          {
            kind: "code",
            title: "JapaneseCalendarFields.tsx",
            code: `import { useState } from "react";
import { DateTimeField, DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import { ja } from "date-fns/locale";

export function JapaneseCalendarFields() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15));

  return (
    <>
      <DateTimeField
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
      />

      <DateTimePicker
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
        editableTrigger
      />
    </>
  );
}`
          }
        ]
      },
      {
        id: "locales-rtl",
        heading: "Locales & LTR/RTL",
        blocks: [
          {
            kind: "p",
            text: "Built-in label dictionaries cover 18 languages: `ko`, `en`, `ja`, `zh-CN`, `zh-TW`, `es`, `fr`, `de`, `pt`, `it`, `ru`, `ar`, `he`, `fa`, `th`, `vi`, `tr`, `hi`. Other locales fall back to English labels; override any string with `labels`."
          },
          {
            kind: "ul",
            items: [
              '`dir` is detected from the locale (Arabic, Hebrew, Persian, Urdu and other RTL languages) and can be forced with `dir="ltr"` or `dir="rtl"`.',
              "The direction reaches the trigger wrapper, `PopoverContent` / `DialogContent`, and Radix `DirectionProvider`; spacing uses logical CSS properties and calendar chevrons are mirrored.",
              "Numeric time inputs, time columns, and `DateTimeField` segments remain left-to-right so digits are never reordered.",
              "`weekendDays` defaults to the CLDR weekend from `Intl.Locale` (for example Friday for Iran, Friday and Saturday for Saudi Arabia and Algeria, Saturday and Sunday for the UAE), with a static fallback.",
              "`getLocaleDefaultNumerals(locale)` returns the locale's usual digit system for the `numerals` prop.",
              "Time inputs and `DateTimeField` accept Arabic-Indic, Persian, Thai, fullwidth and other localized digits; `normalizeLocalizedDigits` converts them to ASCII.",
              "Long Gregorian weekday names, such as Arabic, are shown in their narrow form.",
              "The `close` label is localized for dialog close buttons; the built-in pickers hide that button.",
              'Use `dateOrder="auto"` to order `DateTimeField` segments the way the locale writes dates.'
            ]
          }
        ]
      },
      {
        id: "motion",
        heading: "Motion & reduced motion",
        blocks: [
          {
            kind: "p",
            text: "Pass `motion` to `DateTimePicker`, `DateTimeRangePicker`, or any panel. It adds no runtime dependency; everything is CSS."
          },
          {
            kind: "table",
            headers: ["motion", "Duration", "Behavior"],
            rows: [
              ["default", "180ms", "Fade, scale, and slide with a smooth ease-out curve."],
              [
                "spring",
                "260ms",
                "Physics-based `linear()` spring for overlay entry and day selection, with a `cubic-bezier` fallback."
              ],
              [
                "subtle",
                "130ms",
                "Shorter `ease-out` motion with less scale and no overlay slide."
              ],
              ["none", "0ms", "No animations or transitions inside the picker."]
            ]
          },
          {
            kind: "ul",
            items: [
              "Keyframe animations move only opacity and transform properties (`transform`, `translate`, `scale`), so they never trigger layout.",
              "Month navigation slides the grid in the direction of travel, mirrored in right-to-left layouts.",
              "With `prefers-reduced-motion: reduce`, slide, scale, and spring are removed; only short fades and color changes remain, and time columns jump instead of scrolling smoothly.",
              "Inline `--dtp-motion-duration` and `--dtp-motion-ease` override the built-in timing of `default`, `spring`, and `subtle`. The exception is the `spring` `linear()` curve, which ignores `--dtp-motion-ease`."
            ]
          },
          {
            kind: "p",
            text: "v1.6.0 adds the following polish, all in pure CSS on top of a few `data-*` attributes."
          },
          {
            kind: "ul",
            items: [
              "Sliding pill indicators (`::before` + `data-active-index`) on the AM/PM toggle and the `DateTimeRangePicker` Start/End tabs, mirrored in RTL.",
              "Live range hover preview band while choosing the end date, both forward and backward (`data-range-preview`, `data-range-preview-end`).",
              "Time scroll columns fade at the top and bottom edges (`mask-image` + `scroll-padding-block`) and use proximity scroll snap.",
              "Calendar chevrons nudge on hover with the individual `translate` property, so it composes with `rtl:rotate-180`.",
              "The clear button animates in (`dtp-clear-in`), an open trigger highlights its border, and overlay content staggers subtly (`0 / 20 / 40ms`; not with `subtle` or `none`).",
              "Rejected or clamped time input shakes `TimePickerPanel` and `DateTimeField` (`data-invalid-shake`).",
              "Below `640px`, dialogs enter and leave with a bottom-sheet motion."
            ]
          },
          {
            kind: "code",
            title: "MotionPicker.tsx",
            code: `<DateTimePicker motion="spring" />

<DateTimePicker
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "Keyboard & interaction",
        blocks: [
          {
            kind: "ul",
            items: [
              'Type directly into the `HH` and `mm` numeric inputs (`inputMode="numeric"`). Out-of-range drafts restore cleanly on `blur`.',
              "Press `ArrowUp` or `ArrowDown` inside hour or minute inputs to wrap-around step values respecting `minuteStep`.",
              "In `DateTimeField`, the first `Escape` cancels an unfinished segment draft.",
              "With `timeZone`, a time skipped by daylight saving moves forward, and a repeated time keeps the value's original offset.",
              "Press `Escape` or click outside to close an open `Popover` or `Dialog` without firing `onChange`.",
              "Noon (`12:00 PM`) and midnight (`12:00 AM`) convert cleanly between 12-hour and 24-hour cycles with seconds/ms zeroed."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "Pure domain helpers",
        blocks: [
          {
            kind: "p",
            text: "Exported from the package root: `DateTimePicker`, `DateTimePickerPanel`, `DateTimeRangePicker`, `DateTimeRangePickerPanel`, `DateTimeMultiplePicker`, `DateTimeMultiplePickerPanel`, `TimePicker`, `DateTimeField`, `TimePickerPanel`, `createDefaultDateTimePresets`, `keepOverlayOpenForQuickJump`, `useResolvedOverlayMode`, `isKoreanLocale`, `isValidDate`, `normalizeToMinute`, `normalizeToGranularity`, `normalizeDateTimeRange`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `setSecondsValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `generateSecondOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`, `getTimeZoneShortName`, `toZonedWallDate`, `fromZonedWallDate`, `formatDateTimeDisplay`, `padTwoDigits`, `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDefaultCalendar`, `getLocaleDefaultNumerals`, `normalizeLocalizedDigits`, `getLocaleDateSegmentOrder`, `getCalendarDateParts`, `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`, `buildCalendarLocaleTag`, `createCalendarDateLibOverrides`, `createCalendarFormatters`, and `isDateTimeDisabled`. The non-component helpers are also available from the server-safe `@blueheartsworkshop/date-time-picker/utils` subpath."
          }
        ]
      },
      {
        id: "time-and-multiple-pickers",
        heading: "TimePicker & DateTimeMultiplePicker",
        blocks: [
          {
            kind: "p",
            text: '`TimePicker` is a time-only trigger with its own overlay. `DateTimeMultiplePicker` selects several calendar days; `DateTimeMultiplePickerPanel` is the same selector without an overlay. Both pickers share the overlay props `mode` (`"popover"`, the default, `"dialog"`, or `"auto"`), `desktopModeMediaQuery`, `open` / `defaultOpen` / `onOpenChange` / `onClose`, `placeholder`, `clearable`, `disabled`, `readOnly`, `id`, `name`, and `required`, and forward a `ref` to the trigger button.'
          },
          {
            kind: "table",
            headers: ["TimePicker prop", "Type", "Default", "Description"],
            rows: [
              [
                "value / defaultValue / onChange",
                "Date | null",
                "defaultValue: null",
                "Controlled or uncontrolled value. The time is edited on a `Date`."
              ],
              [
                "needConfirm",
                "boolean",
                "true",
                "Edits stay a draft until Confirm; Cancel discards them. `false` commits each selection immediately and hides the footer."
              ],
              ["hourCycle", "12 | 24", "12", "AM/PM or 24-hour clock."],
              [
                "minuteStep / secondStep",
                "number",
                "1",
                "Intervals of the minute and second columns."
              ],
              ["showSeconds", "boolean", "false", "Adds seconds and uses second granularity."],
              [
                "hideMinutes",
                "boolean",
                "false",
                "Hour-only selection. `showSeconds` takes precedence for the value granularity, so do not combine them."
              ],
              [
                "timePickerStyle",
                '"list" | "wheel"',
                '"list"',
                "Scrollable lists or scroll-snap wheels."
              ],
              [
                "presets",
                "DateTimePickerPreset[]",
                "-",
                "`{ label, value }` buttons; `value` is a `Date` or `(now: Date) => Date`. With `needConfirm` a preset only updates the draft."
              ],
              [
                "minDate / maxDate / disabledTime",
                "Date / (date: Date) => boolean",
                "-",
                "Bounds and predicate. Unavailable options and presets are disabled."
              ],
              [
                "timeZone / showTimeZone",
                "string / boolean",
                "- / false",
                "IANA time zone for the clock, and its short name in the trigger."
              ],
              [
                "locale / dir / labels",
                "Locale / TextDirection / TimePickerLabels",
                "ko / from locale / auto",
                "Language, direction, and label overrides."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "Clock used for the empty-state draft and presets."
              ],
              [
                "name / required",
                "string / boolean",
                "- / false",
                "Submits one hidden input holding the ISO string and takes part in native validation."
              ]
            ]
          },
          {
            kind: "code",
            title: "MeetingTimeForm.tsx",
            code: `import { useState } from "react";
import { TimePicker } from "@blueheartsworkshop/date-time-picker";

export function MeetingTimeForm() {
  const [value, setValue] = useState<Date | null>(null);

  return (
    <form>
      <label htmlFor="meeting-time">Meeting time</label>
      <TimePicker
        id="meeting-time"
        name="meetingTime"
        required
        clearable
        value={value}
        onChange={setValue}
        mode="auto"
        timePickerStyle="wheel"
        showSeconds
        minuteStep={5}
        secondStep={15}
        needConfirm
        presets={[
          {
            label: "09:00",
            value: now => new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9)
          }
        ]}
      />
      {/* Hour-only, 24-hour clock */}
      <TimePicker name="pickupHour" hideMinutes hourCycle={24} />
      <button type="submit">Save</button>
    </form>
  );
}`
          },
          {
            kind: "table",
            headers: ["DateTimeMultiplePicker prop", "Type", "Default", "Description"],
            rows: [
              [
                "value / defaultValue",
                "Date[]",
                "[]",
                "One entry per calendar day, in selection order. Duplicate days are removed."
              ],
              [
                "onChange",
                "(dates: Date[]) => void",
                "-",
                "Called on every add, removal, or shared time change, before Confirm."
              ],
              [
                "onConfirm / onCancel",
                "(dates: Date[]) => void / () => void",
                "-",
                "Footer actions. The overlay closes after either; Cancel does not roll back changes already sent to `onChange`."
              ],
              [
                "minSelected / maxSelected",
                "number",
                "0 / Infinity",
                "Confirm is disabled below the minimum, removal stops at it, and no day can be added past the maximum."
              ],
              [
                "showTime",
                "boolean",
                "false",
                "Shows one time panel whose time applies to every selected day. Without it each date is at the start of its day."
              ],
              [
                "hourCycle / minuteStep / showSeconds / timePickerStyle",
                "time panel props",
                '12 / 1 / false / "list"',
                "Configure the shared time panel."
              ],
              ["quickJump", "boolean", "false", "Month and year grids from the calendar caption."],
              [
                "calendar / numerals / locale / timeZone",
                "calendar props",
                '"gregory" / - / ko / -',
                "Calendar system, digits, language, and time zone."
              ],
              [
                "minDate / maxDate / disablePast / disableFuture / disabledDate",
                "constraints",
                "-",
                "Limit selectable days and times."
              ],
              [
                "showFooter / showActions",
                "boolean",
                "true",
                "Panel only. Cancel and Confirm render when `onCancel` / `onConfirm` are provided."
              ],
              [
                "name / required",
                "string / boolean",
                "- / false",
                "Overlay picker only. One hidden `<input name>` per date (ISO string). `required` asks for at least one date and does not check `minSelected`."
              ]
            ]
          },
          {
            kind: "code",
            title: "ShiftForm.tsx",
            code: `import { useState } from "react";
import {
  DateTimeMultiplePicker,
  DateTimeMultiplePickerPanel
} from "@blueheartsworkshop/date-time-picker";
import { enUS } from "date-fns/locale";

export function ShiftForm() {
  const [dates, setDates] = useState<Date[]>([]);

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        // One ISO string per selected date
        console.log(new FormData(event.currentTarget).getAll("shift"));
      }}
    >
      <DateTimeMultiplePicker
        name="shift"
        required
        value={dates}
        onChange={setDates}
        locale={enUS}
        minSelected={2}
        maxSelected={5}
        showTime
        minuteStep={30}
        quickJump
      />
      <button type="submit">Save</button>

      {/* Inline, without an overlay */}
      <DateTimeMultiplePickerPanel
        value={dates}
        onChange={setDates}
        locale={enUS}
        showFooter={false}
      />
    </form>
  );
}`
          }
        ]
      },
      {
        id: "multi-framework",
        heading: "Multi-framework packages",
        blocks: [
          {
            kind: "p",
            text: "Four ESM workspace packages bring the picker logic beyond React. The adapters depend on `@blueheartsworkshop/date-time-core` and do not use the React package or its stylesheet."
          },
          {
            kind: "table",
            headers: ["Package", "Main API", "Notes"],
            rows: [
              [
                "@blueheartsworkshop/date-time-core",
                "DateTimeController, getCalendarGrid()",
                "Zero dependencies; 15 calendar systems and IANA time zones."
              ],
              [
                "@blueheartsworkshop/date-time-picker-wc",
                "defineDateTimePickerElements()",
                "`<dtp-date-time-picker>` and `<dtp-time-picker>` in the light DOM."
              ],
              [
                "@blueheartsworkshop/date-time-picker-vue",
                "DateTimePicker, TimePicker, useDateTimePicker()",
                "Vue 3.4+, `v-model`."
              ],
              [
                "@blueheartsworkshop/date-time-picker-svelte",
                "createDateTimePickerStore(), dateTimePicker",
                "Svelte 4/5 store and action."
              ]
            ]
          },
          {
            kind: "code",
            title: "Terminal",
            code: `# Core (DateTimeController)
pnpm add @blueheartsworkshop/date-time-core

# Web Components
pnpm add @blueheartsworkshop/date-time-picker-wc

# Vue 3.4+
pnpm add @blueheartsworkshop/date-time-picker-vue vue

# Svelte 4 / 5
pnpm add @blueheartsworkshop/date-time-picker-svelte svelte`
          },
          {
            kind: "p",
            text: "Core: values are instants, while calendar days and clock fields are wall time in `timeZone`. Actions return `false` when a constraint rejects them. With `autoConfirm: false` edits stay in `draft` until `confirm()`, and `reset()` discards them."
          },
          {
            kind: "code",
            title: "core.ts",
            code: `import { DateTimeController } from "@blueheartsworkshop/date-time-core";

const picker = new DateTimeController({
  locale: "en-US",
  timeZone: "America/New_York",
  calendar: "gregory",
  autoConfirm: false
});
const unsubscribe = picker.subscribe(({ draft, value }) => console.log(draft, value));

const { caption, weekdays, weeks } = picker.getCalendarGrid();
picker.selectDate(new Date(2026, 4, 15));
picker.setHour(3, "PM");
picker.confirm();
unsubscribe();`
          },
          {
            kind: "p",
            text: "Web Components: SSR-safe and unstyled; target `[data-dtp-root]` and `[data-dtp-part]`. Observed attributes are `value`, `locale`, `calendar`, `hour-cycle`, `time-zone`, and `disabled`; set other options with `element.controller.setOptions()`. `dtp-change` carries `{ value, iso }`. Include an offset in a `value` string. Arrow-key grid navigation is not implemented."
          },
          {
            kind: "code",
            title: "web-components.ts",
            code: `import { defineDateTimePickerElements } from "@blueheartsworkshop/date-time-picker-wc";

defineDateTimePickerElements();

const element = document.createElement("dtp-date-time-picker");
element.setAttribute("locale", "en-US");
element.setAttribute("hour-cycle", "24");
element.setAttribute("time-zone", "America/New_York");
element.controller.setOptions({ minDate: new Date(), minuteStep: 5 });
element.addEventListener("dtp-change", event => {
  const { value, iso } = (event as CustomEvent).detail;
  console.log(value, iso);
});
document.body.append(element, document.createElement("dtp-time-picker"));`
          },
          {
            kind: "p",
            text: "Vue: the components ship without styles and emit `update:modelValue` and `change`. Pass a getter to `useDateTimePicker()` to keep options reactive; a `value` key makes it controlled. `value`, `formatted`, and `grid` are computed refs."
          },
          {
            kind: "code",
            title: "App.vue",
            code: `<script setup lang="ts">
import {
  DateTimePicker,
  TimePicker,
  useDateTimePicker
} from "@blueheartsworkshop/date-time-picker-vue";
import { ref } from "vue";

const value = ref<Date | null>(null);
const time = ref<Date | null>(null);
const locale = ref("en-US");
const { formatted, grid, selectDate } = useDateTimePicker(() => ({ locale: locale.value }));
</script>

<template>
  <DateTimePicker v-model="value" :locale="locale" :hour-cycle="24" />
  <TimePicker v-model="time" :minute-step="5" />

  <p>{{ grid.caption }} {{ formatted }}</p>
  <button type="button" @click="selectDate(new Date())">Today</button>
</template>`
          },
          {
            kind: "p",
            text: "Svelte: the store follows the Svelte store contract. The `use:dateTimePicker` action edits `datetime-local`, `date`, or text inputs (`YYYY-MM-DD HH:mm`) and writes `data-value` on other elements. It dispatches `dtp-change`, except for updates made through its own `value` parameter."
          },
          {
            kind: "code",
            title: "Picker.svelte",
            code: `<script lang="ts">
  import {
    createDateTimePickerStore,
    dateTimePicker
  } from "@blueheartsworkshop/date-time-picker-svelte";

  const picker = createDateTimePickerStore({ locale: "en-US" });
</script>

<input
  type="datetime-local"
  use:dateTimePicker={{ store: picker }}
  on:dtp-change={event => console.log(event.detail.iso)}
/>
<button type="button" on:click={() => picker.setMinute(30)}>:30</button>
<p>{$picker.value?.toISOString()}</p>`
          }
        ]
      }
    ]
  },
  "yaml-spec": {
    title: "Declarative YAML / JSON Spec",
    summary:
      "Define overlay mode, design tokens, label overrides, and relative presets as validated YAML or JSON using @blueheartsworkshop/date-time-core/spec (re-exported by @blueheartsworkshop/date-time-picker).",
    sections: [
      {
        id: "overview",
        heading: "Overview",
        blocks: [
          {
            kind: "p",
            text: "Both packages stay free of bundled YAML parsers. Parse YAML with your own parser (for example `yaml` or `js-yaml`) or use `JSON.parse`, then pass the result to `validateDateTimePickerSpec` or `resolveDateTimePickerSpec`."
          },
          {
            kind: "code",
            title: "picker-spec.yaml",
            code: `# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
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
    offsetMinutes: 30`
          }
        ]
      },
      {
        id: "api",
        heading: "Exports & usage",
        blocks: [
          {
            kind: "table",
            headers: ["Export", "Signature", "Purpose"],
            rows: [
              [
                "`validateDateTimePickerSpec`",
                "`(input: unknown) => DateTimePickerSpec`",
                "Validates input and returns a normalized copy, or throws `DateTimePickerSpecError`."
              ],
              [
                "`resolveDateTimePickerSpec`",
                "`(input: unknown, referenceDate?: Date)`",
                "Validates the spec and compiles relative `presets` into `{ id, label, getValue: () => Date }[]`."
              ],
              [
                "`DateTimePickerSpecError`",
                "`class extends Error { readonly issues }`",
                "Reports all validation issues with `path`, `code`, and `message`."
              ]
            ]
          },
          {
            kind: "code",
            title: "ConfiguredPicker.tsx",
            code: `import {
  DateTimePicker,
  DateTimePickerSpecError,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";
import { parse } from "yaml"; // BYO YAML parser

export function ConfiguredPicker({ yamlText }: { yamlText: string }) {
  try {
    const { mode, design, labels, presets } = resolveDateTimePickerSpec(parse(yamlText));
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
      console.error(error.issues);
    }
    throw error;
  }
}`
          }
        ]
      },
      {
        id: "schema",
        heading: "Top-level schema fields",
        blocks: [
          {
            kind: "p",
            text: "All top-level fields are optional (`additionalProperties: false`). The JSON Schema (Draft 2020-12) is shipped at `packages/core/schema/date-time-picker-spec.schema.json`."
          },
          {
            kind: "table",
            headers: ["Key", "Type / Values", "Notes"],
            rows: [
              ["`version`", "`1`", "Optional schema version literal."],
              ["`mode`", "`popover` | `dialog` | `auto`", "Overlay display mode."],
              [
                "`design`",
                "`DateTimeDesignSpec`",
                "`variant`, `size`, `radius`, `density`, `theme`, `headerVariant`, `dayShape`, `motion`, `orientation`."
              ],
              [
                "`labels`",
                "`Record<string, string>`",
                "Rejects `__proto__`, `constructor`, and `prototype`."
              ],
              [
                "`presets`",
                "`DateTimePresetSpec[]`",
                "Unique non-empty `id`, non-empty `label`, optional `offsetDays`, `time` (`HH:mm`/`HH:mm:ss`), and `offsetMinutes`."
              ]
            ]
          },
          {
            kind: "p",
            text: "Relative presets capture `referenceDate ?? new Date()` once at resolution time, apply `Math.trunc(offsetDays)`, then local `time`, then elapsed `offsetMinutes`. Quote `time` values in YAML to keep them as strings."
          }
        ]
      }
    ]
  },
  theming: {
    title: "Theming & dark mode",
    summary:
      "Public --dtp-* CSS custom properties, 10 built-in OKLCH presets, 5 variants, layout axes, and portal-safe dark mode.",
    sections: [
      {
        id: "stylesheet",
        heading: "Loading the stylesheet",
        blocks: [
          {
            kind: "p",
            text: "Import the prebuilt stylesheet once in your app entry file. It ships no Tailwind Preflight and declares no `:root` / `.dark` tokens. `--dtp-*` variables fall back to shadcn token names whose defaults are declared on the picker's `[data-slot]` elements (including `popover-content` and `dialog-content`), so your `:root` shadcn tokens are not inherited; set `--dtp-*` to match your brand."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheartsworkshop/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "presets",
        heading: "Built-in theme & density presets",
        blocks: [
          {
            kind: "p",
            text: "Ten calibrated light/dark OKLCH presets ship in `styles.css`. Pass `theme` and `density` as props (forwarded automatically to Radix portals) or apply the matching class on a parent wrapper."
          },
          {
            kind: "table",
            headers: ["Preset / Class", "Description"],
            rows: [
              [
                "neutral / .dtp-theme-neutral",
                "Default monochrome palette based on the `--primary` and `--border` tokens."
              ],
              [
                "ocean / .dtp-theme-ocean",
                "Crisp blue/cyan accent palette with calibrated dark-mode contrast."
              ],
              [
                "emerald / .dtp-theme-emerald",
                "Green botanical accent palette with slightly softer `0.75rem` corners."
              ],
              [
                "amber / .dtp-theme-amber",
                "Warm gold/amber accent palette for scheduling or booking flows."
              ],
              [
                "rose / .dtp-theme-rose",
                "Coral/rose accent palette with `0.875rem` rounded surfaces."
              ],
              [
                "violet / .dtp-theme-violet",
                "Violet accent palette with balanced light/dark contrast."
              ],
              [
                "teal / .dtp-theme-teal",
                "Teal accent palette suited for dashboards and analytics UIs."
              ],
              [
                "slate / .dtp-theme-slate",
                "Cool slate neutral palette for dense operational tools."
              ],
              ["sunset / .dtp-theme-sunset", "Warm sunset coral-orange accent palette."],
              [
                "midnight / .dtp-theme-midnight",
                "Deep indigo accent palette tuned for dark-first surfaces."
              ],
              [
                "compact / .dtp-density-compact",
                "Tighter sizing (`1.75rem` cells, `2rem` trigger height, `11.5rem` scroll lists)."
              ]
            ]
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "All --dtp-* custom properties",
        blocks: [
          {
            kind: "table",
            headers: ["Variable", "Default / Fallback", "Role"],
            rows: [
              ["--dtp-bg", "var(--background)", "Trigger button and time list background."],
              ["--dtp-fg", "var(--foreground)", "Primary text color."],
              ["--dtp-surface", "var(--popover)", "Overlay and calendar surface color."],
              ["--dtp-muted", "var(--muted)", "Footer tint, meridiem rail, and subtle surfaces."],
              [
                "--dtp-muted-fg",
                "var(--muted-foreground)",
                "Placeholder, weekdays, and field labels."
              ],
              ["--dtp-border", "var(--border)", "Input borders, dividers, and overlay outline."],
              [
                "--dtp-accent",
                "var(--primary)",
                "Header bar, selected day, active slot, and Confirm button."
              ],
              [
                "--dtp-accent-fg",
                "var(--primary-foreground)",
                "Text/icon color on `--dtp-accent`."
              ],
              [
                "--dtp-hover-bg",
                "var(--accent)",
                "Hover background for days, trigger, and clear button."
              ],
              ["--dtp-hover-fg", "var(--accent-foreground)", "Hover text color."],
              ["--dtp-ring", "var(--ring)", "Keyboard focus ring color."],
              [
                "--dtp-radius",
                "var(--radius)",
                "Shared corner radius across trigger, panel, and overlays."
              ],
              ["--dtp-trigger-width", "280px", "Maximum trigger width."],
              ["--dtp-trigger-height", "2.25rem", "Trigger button height."],
              ["--dtp-cell-size", "2rem", "Calendar day button width and height."],
              ["--dtp-time-height", "13.5rem", "Scrollable height of hour and minute columns."],
              ["--dtp-shadow", "Elevation shadow", "Shadow on Popover and Dialog overlays."],
              [
                "--dtp-motion-duration",
                "180ms",
                "Base animation and transition duration (`spring` 260ms, `subtle` 130ms)."
              ],
              [
                "--dtp-motion-ease",
                "cubic-bezier(0.22, 1, 0.36, 1)",
                "Easing for overlay entry, month transitions, and selection (`subtle` uses `ease-out`)."
              ],
              ["--dtp-font-family", "inherit", "Font family override scoped to picker slots."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "Dark mode & Radix portals",
        blocks: [
          {
            kind: "p",
            text: "Because Radix `PopoverContent` and `DialogContent` render in portals on `document.body`, toggle `.dark` on `<html>` (`document.documentElement`) rather than a nested wrapper so overlays inherit dark tokens."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `const isDark = scheme === "dark" || (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark", isDark);
document.documentElement.style.colorScheme = isDark ? "dark" : "light";`
          }
        ]
      }
    ]
  },
  customizing: {
    title: "Customizing styles",
    summary:
      "Target individual slots via classNames, stable [data-slot] CSS selectors, and custom DayButton components.",
    sections: [
      {
        id: "three-levels",
        heading: "Three levels of customization",
        blocks: [
          {
            kind: "table",
            headers: ["Level", "Best for", "Mechanism"],
            rows: [
              [
                "1. Presets & density",
                "Fast brand alignment or compact sidebars",
                '`theme="ocean"`, `density="compact"`'
              ],
              [
                "2. CSS variables",
                "Exact colors, radii, cell size, scroll height",
                "`--dtp-*` on `:root`, wrapper, or `style` prop"
              ],
              [
                "3. Slots & selectors",
                "Gradients, shadows, badges, prices in cells",
                '`classNames`, `[data-slot="..."]`, `components={{ DayButton }}`'
              ]
            ]
          }
        ]
      },
      {
        id: "data-slots",
        heading: "Public [data-slot] selectors",
        blocks: [
          {
            kind: "table",
            headers: ["Selector", "Target element"],
            rows: [
              ['[data-slot="date-time-picker"]', "Trigger wrapper root element."],
              ['[data-slot="date-time-picker-trigger"]', "Trigger button."],
              ['[data-slot="date-time-picker-clear"]', "Clear (`X`) button."],
              [
                '[data-slot="date-time-picker-content"]',
                "Inner wrapper inside Popover/Dialog portal."
              ],
              [
                '[data-slot="date-time-picker-panel"]',
                "Panel root (header + calendar + time + footer)."
              ],
              ['[data-slot="date-time-picker-header"]', "Top summary bar."],
              ['[data-slot="date-time-picker-calendar"]', "Calendar wrapper."],
              [
                '[data-slot="calendar-day-button"]',
                'Each day button (`[data-selected="true"]`, `[data-today="true"]`).'
              ],
              ['[data-slot="time-picker-panel"]', "Time selector panel root."],
              ['[data-slot="time-picker-inputs"]', "Numeric `HH` / `mm` inputs and meridiem area."],
              ['[data-slot="time-picker-meridiem"]', "AM/PM toggle group."],
              ['[data-slot="time-picker-columns"]', "Scrollable hour and minute lists."],
              ['[data-slot="date-time-picker-footer"]', "Bottom Now / Cancel / Confirm bar."]
            ]
          }
        ]
      },
      {
        id: "classnames-recipe",
        heading: "classNames recipe (portal-safe)",
        blocks: [
          {
            kind: "code",
            title: "CustomSlots.tsx",
            code: `<DateTimePicker
  theme="ocean"
  density="compact"
  classNames={{
    trigger: "rounded-full px-4 shadow-sm",
    content: "border-2 border-sky-500/40",
    header: "bg-gradient-to-r from-indigo-600 to-sky-500 text-white",
    footer: "bg-slate-50 dark:bg-slate-900"
  }}
  style={{ "--dtp-radius": "0.875rem" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "Custom DayButton with rates or event dots",
        blocks: [
          {
            kind: "code",
            title: "PriceDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheartsworkshop/date-time-picker";

function PriceDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const isPromo = props.day.date.getDate() % 4 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} className="pb-2.5" />
      {!props.modifiers.outside && (
        <span className={isPromo ? "absolute bottom-0.5 text-[9px] font-semibold text-emerald-600" : "absolute bottom-0.5 text-[9px] text-muted-foreground"}>
          {isPromo ? "$45" : "$60"}
        </span>
      )}
    </div>
  );
}

<DateTimePicker
  style={{ "--dtp-cell-size": "2.625rem" } as React.CSSProperties}
  components={{ DayButton: PriceDayButton }}
/>`
          }
        ]
      }
    ]
  },
  testing: {
    title: "Testing & architecture",
    summary:
      "How domain logic, locale-aware defaults, theming portal forwarding, and UI overlays are verified.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD, accessibility & registry tests",
        blocks: [
          {
            kind: "p",
            text: "Vitest runs unit and component tests, scenarios from 7 Gherkin `.feature` suites (`@amiceli/vitest-cucumber`), `axe-core` accessibility audits, and `shadcn` registry synchronization checks under `tests/specs/`."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature`: runs in Node covering hour cycles, noon/midnight boundaries, leap years, clamping, time constraints, granularity, IANA DST timezone conversion, and KO/EN `formatDateTimeDisplay`.",
              "`date-time-picker-popover.feature` · `date-time-picker-dialog-and-keyboard.feature`: cover preview-before-confirm, cancel rollback, `Dialog`, `hideTrigger`, keyboard stepping, blur restore, custom `DayButton`, and portal forwarding.",
              '`date-time-picker-enhancements.feature` · `date-time-picker-v12.feature` · `date-time-picker-design.feature`: cover presets, `needConfirm`, `DateTimeField`, `DateTimeRangePicker`, seconds/granularity, `mode="auto"`, 10 themes, and 5 variants.',
              "`date-time-picker-i18n-rtl.feature` · `calendar-systems.spec.ts`: cover locale labels, calendar systems, numerals, and RTL behavior.",
              "`date-time-picker-a11y.spec.tsx` & `registry.spec.ts`: verify 0 `axe-core` ARIA violations across all components and keep `public/r/*.json` synchronized with `registry.json`."
            ]
          }
        ]
      },
      {
        id: "e2e-testing",
        heading: "Playwright real-browser E2E tests",
        blocks: [
          {
            kind: "p",
            text: "Real Chromium E2E tests under `e2e/date-time-picker.e2e.ts` verify Radix portal layout, keyboard input, `Dialog` Escape dismissal, `DateTimeField` segment editing, `DateTimeRangePicker` presets, Theme Studio computed CSS tokens, dark mode, bilingual routing, `/r/*.json` registry endpoints, Arabic and Persian RTL calendars, Japanese era with ISO week numbers, motion presets with directional month transitions, `prefers-reduced-motion`, sliding pill indicators with the range hover preview, and the mobile sheet dialog with an inline duration override (15 tests in total)."
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS mutation testing",
        blocks: [
          {
            kind: "p",
            text: "Mutation runs execute via `@stryker-mutator/vitest-runner` and `@stryker-mutator/typescript-checker` (`break: 80`). The v1.7.0 mutation scores are **91.52% for the domain** and **89.25% for `DateTimeField`**. Static Tailwind class maps live in `date-time-picker.styles.ts` and are excluded so scores reflect behavioral logic only."
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI, Pages & npm release workflows",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: runs Biome `lint`, `typecheck`, `test:coverage`, `build`, `check:registry`, `pack:check`, `check:packages` (`publint` + `attw`), `size` (`size-limit`), workspace package build/typecheck (`build:packages` / `typecheck:packages`), multi-timezone (`UTC`, `America/Los_Angeles`) and React 18 runtime verification jobs, plus Playwright Chromium `test:e2e` on pushes and pull requests.",
              "`mutation.yml`: scheduled weekly StrykerJS mutation run across domain and UI targets.",
              "`check:release`: local all-in-one pre-release gate combining `lint`, `typecheck`, `test:coverage`, `build`, `check:registry`, `check:packages`, `size`, and `pack:check`.",
              "`deploy-pages.yml`: builds the bilingual demo/docs site (`/`, `/ko/`, `/docs/*`), compiled `shadcn` registry (`/r/*.json`), and Storybook 11 (`/storybook/`) into `build-pages/` and deploys to GitHub Pages.",
              "`release.yml`: manual `workflow_dispatch` with dry-run default (`publish: false`); when enabled, publishes `@blueheartsworkshop/date-time-picker` with `--provenance`, pushes tag `v<version>`, and creates a GitHub Release."
            ]
          }
        ]
      },
      {
        id: "troubleshooting-migration",
        heading: "Troubleshooting & migration checklist",
        blocks: [
          {
            kind: "p",
            text: "Quick reference: find the symptom, run the action, then verify."
          },
          {
            kind: "table",
            headers: ["Symptom / condition", "Action", "Verify"],
            rows: [
              [
                "Picker renders unstyled (npm package)",
                "Import `@blueheartsworkshop/date-time-picker/styles.css` once in the app entry. It is prebuilt, so it works with or without Tailwind, including Tailwind v4 apps.",
                "The calendar grid and trigger are styled."
              ],
              [
                "Themes missing after a shadcn registry install",
                'Add `@import "./styles/date-time-picker.css";` to your global CSS, adjusting the path to your project.',
                '`theme="ocean"` changes the accent color.'
              ],
              [
                "`:root` shadcn tokens are ignored (npm stylesheet)",
                "Set `--dtp-*` variables (for example `--dtp-accent`, `--dtp-radius`) on `:root`, a wrapper, or the `style` prop.",
                "The trigger and the portal overlay both use your colors."
              ],
              [
                "Time shifts on a DST spring-forward day",
                "Expected: a skipped wall time moves forward by the offset change. Pass an IANA `timeZone`.",
                "Check the submitted ISO string."
              ],
              [
                "Repeated hour on a DST fall-back day",
                "The current value's offset is kept when it fits; otherwise the earlier occurrence is used.",
                "Compare the UTC offset of the value."
              ],
              [
                "Value snaps to a limit or is rejected",
                "`minDate` / `maxDate` are full instants (date and time) and typed time may be clamped to them. `disabledTime` is a predicate that rejects and never picks another time.",
                "Test both boundaries in the target `timeZone`."
              ],
              [
                "Server Component import fails",
                "The main entry is `'use client'`. Render pickers in a Client Component and import server-side helpers from `@blueheartsworkshop/date-time-picker/utils`.",
                "The build passes and function props stay on the client."
              ]
            ]
          },
          {
            kind: "code",
            title: "Next.js (App Router)",
            code: `// app/booking/BookingField.tsx
"use client";

import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import "@blueheartsworkshop/date-time-picker/styles.css";

export function BookingField() {
  return <DateTimePicker name="booking" disabledDate={date => date.getDay() === 0} />;
}

// app/booking/page.tsx (Server Component)
import { formatDateTimeDisplay } from "@blueheartsworkshop/date-time-picker/utils";`
          },
          {
            kind: "p",
            text: "Migrating from `@blueheart0/date-time-picker`:"
          },
          {
            kind: "ul",
            items: [
              "Replace the npm package and every import path, including the `/utils` subpath.",
              "Update the CSS import to `@blueheartsworkshop/date-time-picker/styles.css`.",
              "Change shadcn registry URLs from `blueheart0.github.io` to `https://blueheartsworkshop.github.io/date-time-picker/r/<name>.json`.",
              "Rename workspace packages from the `@blueheart0/` scope to `@blueheartsworkshop/`.",
              "Search the codebase and lockfile for `@blueheart0`, then run typecheck, build, and tests."
            ]
          },
          {
            kind: "code",
            title: "Terminal",
            code: `# 1. Swap the package
pnpm remove @blueheart0/date-time-picker
pnpm add @blueheartsworkshop/date-time-picker

# 2. Replace import paths
#    "@blueheart0/date-time-picker"            -> "@blueheartsworkshop/date-time-picker"
#    "@blueheart0/date-time-picker/utils"      -> "@blueheartsworkshop/date-time-picker/utils"
#    "@blueheart0/date-time-picker/styles.css" -> "@blueheartsworkshop/date-time-picker/styles.css"

# 3. shadcn registry users: re-add from the new URL and review the diff
npx shadcn@latest add https://blueheartsworkshop.github.io/date-time-picker/r/date-time-picker.json`
          }
        ]
      }
    ]
  }
};

const koDocs: Record<DocSlug, DocContent> = {
  api: {
    title: "컴포넌트 API",
    summary:
      "@blueheartsworkshop/date-time-picker의 전체 Props, 로케일 자동 기본값, 키보드 조작 규칙, 순수 도메인 유틸 함수 명세입니다.",
    sections: [
      {
        id: "date-time-picker-props",
        heading: "DateTimePicker",
        blocks: [
          {
            kind: "p",
            text: "기본 플로팅 `Popover`, 중앙 `Dialog` 모달, 트리거 없는 외부 제어 모달(`hideTrigger`)을 모두 지원하는 최상위 컴포넌트입니다."
          },
          {
            kind: "table",
            headers: ["Prop", "타입", "기본값", "설명"],
            rows: [
              ["value / defaultValue", "Date | null", "null", "제어 / 비제어 선택 일시 값."],
              [
                "onChange",
                "(date: Date | null) => void",
                "-",
                "`확인` 클릭 또는 초기화(`X`) 시 호출."
              ],
              [
                "mode",
                '"popover" | "dialog" | "auto"',
                '"popover"',
                "오버레이 방식. `auto`는 `desktopModeMediaQuery` 기준으로 데스크톱(Popover)/모바일(Dialog) 자동 전환."
              ],
              ["open / defaultOpen", "boolean", "false", "제어 / 비제어 열림 상태."],
              ["onOpenChange / onClose", "callbacks", "-", "열림 상태 변경 및 닫힘 이벤트 콜백."],
              ["hourCycle", "12 | 24", "12", "12시간제(AM/PM 토글) 또는 24시간제."],
              ["minuteStep / secondStep", "number", "1", "분/초 선택 간격(1~30 정수 범위로 보정)."],
              [
                "granularity / showSeconds",
                '"day" | "hour" | "minute" | "second" / boolean',
                '"minute" / false',
                "최소 선택 단위 제어. `showSeconds`로 HH:mm:ss 3컬럼 선택 활성화."
              ],
              [
                "locale",
                "Locale",
                "ko",
                "`date-fns` 로케일. 날짜 포맷·월 드롭다운·placeholder·라벨 기본 언어가 자동으로 맞춰집니다."
              ],
              [
                "dir",
                '"ltr" | "rtl"',
                "로케일 자동",
                "글자 방향. 트리거, Radix 포털, `DirectionProvider`까지 전달됩니다."
              ],
              [
                "calendar",
                "CalendarSystem",
                '"gregory"',
                "달력 패널과 `editableTrigger`의 날짜 입력 칸에 적용하는 15종 달력 체계."
              ],
              [
                "numerals",
                "CalendarNumerals",
                "-",
                "달력과 날짜 문자열의 숫자 표기(`latn`, `arab`, `arabext`, `thai`, `deva`, `hanidec` 등)."
              ],
              [
                "showWeekNumber / ISOWeek",
                "boolean",
                "false",
                "주차 열 표시. `ISOWeek`는 월요일 시작 ISO 8601 주차를 사용합니다."
              ],
              [
                "weekendDays",
                "readonly number[]",
                "로케일 자동",
                "`data-weekend`를 붙일 요일(`0` = 일요일)."
              ],
              [
                "dateOrder",
                '"ymd" | "mdy" | "dmy" | "auto"',
                '"ymd"',
                "`editableTrigger` / `DateTimeField`의 연·월·일 순서. `auto`는 로케일을 따릅니다."
              ],
              ["displayFormat", "string", "자동", "트리거 및 패널 요약 영역의 커스텀 포맷 문자열."],
              [
                "timeZone / showTimeZone",
                "string / boolean",
                "- / false",
                "외부 패키지 없는 IANA 타임존 변환(`Intl.DateTimeFormat`) 및 배지 표시."
              ],
              [
                "placeholder",
                "string",
                "로케일 자동",
                "값이 `null`일 때 트리거 버튼에 표시할 문구."
              ],
              [
                "clearable",
                "boolean",
                "false",
                "초기화(`X`) 버튼 표시 및 `Backspace`/`Delete` 키 초기화 지원."
              ],
              [
                "editableTrigger",
                "boolean",
                "false",
                "인라인 세그먼트 `DateTimeField`와 달력 버튼을 표시하고 필드에 `calendar`를 전달합니다."
              ],
              [
                "needConfirm",
                "boolean",
                "true",
                "`false`이면 확인/취소 버튼을 숨기고 변경 즉시 `onChange` 호출. `true`를 명시하면 `editableTrigger` 필드는 읽기 전용."
              ],
              [
                "presets",
                "DateTimePickerPreset[]",
                "-",
                '푸터 상단(또는 `presetLayout="sidebar"`일 때 사이드바)에 표시되는 빠른 선택 프리셋 버튼 목록.'
              ],
              [
                "presetLayout",
                '"row" | "sidebar"',
                '"row"',
                "프리셋 배치 방식(`row` 가로 행 또는 `sidebar` 세로 사이드바). `createDefaultDateTimePresets(locale?, timeZone?)`와 함께 사용 가능."
              ],
              [
                "quickJump",
                "boolean",
                "false",
                "15종 달력 전체에서 `일 -> 월 -> 연도(12년 그리드)` 빠른 전환을 활성화합니다. `keepOverlayOpenForQuickJump` 헬퍼 참조."
              ],
              [
                "timePickerStyle",
                '"list" | "wheel"',
                '"list"',
                "스크롤 컬럼(`list`) 또는 `Home`/`End` 키보드를 지원하는 모바일 scroll-snap 휠(`wheel`) 스타일."
              ],
              [
                "id / name / required / readOnly",
                "form props",
                "-",
                "`<label htmlFor>` 연결(`editableTrigger`는 첫 입력 칸), `name` 제출값, `required` / `disabled` 기본 폼 검증, 읽기 전용 제어."
              ],
              [
                "aria-invalid / aria-describedby",
                "ARIA props",
                "-",
                "유효성 오류 상태 및 설명 요소 연결."
              ],
              ["disabled", "boolean", "false", "트리거 및 초기화 버튼 상호작용 비활성화."],
              ["hideTrigger", "boolean", "false", "외부 제어 모달용 내장 트리거 버튼 숨김."],
              [
                "minDate / maxDate / disablePast / disableFuture",
                "Date / boolean",
                "-",
                "최소/최대 일시 제한. 직접 입력, 날짜 클릭, 현재, 확인, 프리셋에 모두 적용."
              ],
              [
                "weekStartsOn / numberOfMonths",
                "0..6 / number",
                "로케일 / 1",
                "`react-day-picker` v10으로 그대로 전달."
              ],
              [
                "disabledDate / disabledTime",
                "(date: Date) => boolean",
                "-",
                "특정 날짜 또는 시간대를 비활성화하는 커스텀 판별 함수."
              ],
              [
                "components",
                "{ DayButton, Header, Footer, TriggerIcon, ClearIcon }",
                "-",
                "달력 날짜 셀, 헤더, 푸터, 트리거 아이콘, 초기화 아이콘 교체용 커스텀 슬롯."
              ],
              [
                "labels",
                "DateTimePickerLabels",
                "로케일 자동",
                "버튼, 입력 라벨, `am`/`pm`, `second`, 초기화 및 다이얼로그 접근성 문구 재정의."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "`현재` 버튼과 테스트 결정론적 실행을 위한 시계 주입 함수."
              ],
              [
                "theme",
                '"neutral" | "ocean" | "emerald" | "amber" | "rose" | "violet" | "teal" | "slate" | "sunset" | "midnight"',
                '"neutral"',
                "Radix 포털까지 전달되는 10종 내장 OKLCH 프리셋."
              ],
              [
                "variant",
                '"default" | "minimal" | "soft" | "outline" | "glass"',
                '"default"',
                "Radix 포털까지 전달되는 5종 외형 variant."
              ],
              [
                "headerVariant / dayShape / orientation",
                "design axes",
                "solid / rounded / horizontal",
                "헤더 스타일(`solid | subtle | none`), 날짜 셀 모양(`rounded | circle | square`), 배치 방향."
              ],
              [
                "size / radius / density",
                "design axes",
                "md / md / default",
                "크기(`sm | md | lg`), 모서리 반경(`none..xl`), 컴팩트 밀도."
              ],
              [
                "motion",
                '"default" | "spring" | "subtle" | "none"',
                '"default"',
                "오버레이, 월 전환, 마이크로 인터랙션의 모션 프리셋. Radix 포털까지 전달됩니다."
              ],
              ["style", "CSSProperties", "-", "`--dtp-*` 인라인 변수 포함(포털까지 자동 전달)."],
              [
                "classNames",
                "DateTimePickerClassNames",
                "-",
                "세부 슬롯 클래스(`root`, `trigger`, `triggerIcon`, `clearButton`, `content`, `panel`, `header`, `headerLabel`, `headerValue`, `calendar`, `timePanel`, `timeInput`, `meridiemGroup`, `meridiemButton`, `timeOption`, `presets`, `presetButton`, `footer`, `nowButton`, `cancelButton`, `confirmButton`)."
              ]
            ]
          }
        ]
      },
      {
        id: "range-and-forms",
        heading: "범위, 폼, 서버 코드",
        blocks: [
          {
            kind: "ul",
            items: [
              "`DateTimeRangePicker`는 시작과 종료 모두 제약을 검사합니다. `excludeDisabled`(기본값 `false`)를 켜면 `disabledDate` 날짜를 포함하는 범위도 거부합니다.",
              "시작/종료는 WAI-ARIA 탭(`ArrowLeft`, `ArrowRight`, `Home`, `End`)이며 범위 요약을 정중하게(polite) 알립니다.",
              "`required`와 `disabled`는 기본 폼 검증에 반영되며, 범위는 `<name>From`, `<name>To`를 ISO 문자열로 제출합니다.",
              "React 18과 19를 지원합니다. 메인 진입점은 `'use client'`이며 서버 코드는 `@blueheartsworkshop/date-time-picker/utils`에서 헬퍼를 임포트합니다."
            ]
          },
          {
            kind: "code",
            title: "BookingForm.tsx",
            code: `<form>
  <label htmlFor="appointment">예약 일시</label>
  <DateTimePicker id="appointment" name="appointment" required editableTrigger />

  <DateTimeRangePicker
    name="stay"
    disabledDate={date => date.getDay() === 0}
    excludeDisabled
  />
  <button type="submit">저장</button>
</form>`
          }
        ]
      },
      {
        id: "panels",
        heading: "DateTimePickerPanel, TimePicker, DateTimeMultiplePicker & TimePickerPanel",
        blocks: [
          {
            kind: "p",
            text: '오버레이 없이 달력과 시간 패널을 직접 임베딩하려면 `DateTimePickerPanel`, 시간 선택만 단독 임베딩하려면 `TimePickerPanel`, 독립 시간 오버레이 피커는 `TimePicker`, 다중 날짜 선택(`minSelected`/`maxSelected`, 칩 제거, 공통 `showTime`, `quickJump`, `timePickerStyle="wheel"`)은 `DateTimeMultiplePicker` / `DateTimeMultiplePickerPanel`을 사용하세요.'
          },
          {
            kind: "ul",
            items: [
              "`createDefaultDateTimePresets(locale?, timeZone?)`: 단일 피커용 로케일 자동 빠른 선택 프리셋을 생성합니다.",
              "`keepOverlayOpenForQuickJump`: 빠른 점프 선택 시 오버레이가 조기에 닫히지 않도록 보호하는 헬퍼입니다.",
              "워크스페이스 패키지: `@blueheartsworkshop/date-time-core`(무의존성 도메인 엔진·`DateTimeController`), `@blueheartsworkshop/date-time-picker-wc`(Web Components), `@blueheartsworkshop/date-time-picker-vue`(Vue 3), `@blueheartsworkshop/date-time-picker-svelte`(Svelte 4/5)."
            ]
          },
          {
            kind: "code",
            title: "InlinePanel.tsx",
            code: `import { DateTimePickerPanel, TimePickerPanel } from "@blueheartsworkshop/date-time-picker";
import { ko } from "date-fns/locale";

<DateTimePickerPanel
  value={value}
  onChange={setValue}
  locale={ko}
  theme="emerald"
  density="compact"
  hourCycle={24}
  minuteStep={10}
  showFooter={false}
/>

<TimePickerPanel value={value} onChange={setValue} locale={ko} hourCycle={12} minuteStep={15} />`
          }
        ]
      },
      {
        id: "calendar-systems",
        heading: "15종 달력 체계",
        blocks: [
          {
            kind: "p",
            text: "날짜 피커와 달력 패널에 `calendar`를 전달하세요. 런타임의 `Intl`(ICU) 데이터를 사용하므로 추가 의존성이 없으며, 선택 값은 항상 표준 `Date`입니다."
          },
          {
            kind: "table",
            headers: ["calendar", "이름", "월·연도 구조"],
            rows: [
              ["gregory", "그레고리력", "기본값."],
              ["buddhist", "태국 불기", "그레고리력 월, 불기 연도."],
              ["japanese", "일본 연호", "그레고리력 월, 레이와 등 연호 표기."],
              ["roc", "민국력", "그레고리력 월, 민국 연도."],
              ["persian", "페르시아력(태양 히즈라)", "고유 태양력 월."],
              ["islamic-umalqura", "이슬람력(움 알쿠라)", "고유 태음력 월."],
              ["islamic-civil", "이슬람력(표준 산술)", "고유 태음력 월."],
              ["islamic-tbla", "이슬람력(산술, 천문 기점)", "고유 태음력 월."],
              ["islamic-rgsa", "이슬람력(사우디 관측)", "고유 태음력 월."],
              ["hebrew", "히브리력", "윤달을 포함한 태음태양력 월."],
              ["chinese", "중국 음력", "태음태양력 월."],
              ["dangi", "단기 음력", "태음태양력 월."],
              ["indian", "인도 국정력(사카)", "고유 태양력 월."],
              ["ethiopic", "에티오피아력", "13개월 체계."],
              ["coptic", "콥트력", "13개월 체계."]
            ]
          },
          {
            kind: "p",
            text: "사용자 지정 `displayFormat`은 그레고리력 날짜를 라틴 숫자로 출력합니다. 숫자 시간 입력란과 시간 컬럼도 라틴 숫자로 표시합니다."
          },
          {
            kind: "code",
            title: "PersianPicker.tsx",
            code: `import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import { faIR } from "date-fns/locale";

<DateTimePicker locale={faIR} calendar="persian" numerals="arabext" />`
          }
        ]
      },
      {
        id: "date-time-field",
        heading: "DateTimeField",
        blocks: [
          {
            kind: "p",
            text: '`DateTimeField`와 `editableTrigger`를 사용하는 `DateTimePicker`는 `calendar`(기본값 `"gregory"`)로 15종 `CalendarSystem`을 모두 지원합니다. 연도 자릿수와 월·일 범위는 달력에 맞춰 바뀌며 에티오피아력과 콥트력은 13월을 지원합니다. 일본력은 레이와 같은 연호 배지를 표시합니다. 입력 칸은 현지 숫자를 받아 라틴 숫자로 표시합니다. 입력한 숫자는 칸이 가득 차거나 `Enter`, `ArrowLeft`/`ArrowRight` 이동, 포커스 이탈 시 확정되며 `Escape`로 취소합니다. 중국·단기 음력 윤달은 배지로, 1912년 이전 민국력은 B.R.O.C.로 표시합니다. 값은 표준 `Date`입니다.'
          },
          {
            kind: "table",
            headers: ["Prop", "타입", "기본값", "설명"],
            rows: [
              [
                "calendar",
                "CalendarSystem",
                '"gregory"',
                "연·월·일 입력 칸을 표시하고 편집할 때 적용하는 달력 체계."
              ]
            ]
          },
          {
            kind: "code",
            title: "JapaneseCalendarFields.tsx",
            code: `import { useState } from "react";
import { DateTimeField, DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import { ja } from "date-fns/locale";

export function JapaneseCalendarFields() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 4, 15));

  return (
    <>
      <DateTimeField
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
      />

      <DateTimePicker
        value={value}
        onChange={setValue}
        locale={ja}
        calendar="japanese"
        dateOrder="auto"
        editableTrigger
      />
    </>
  );
}`
          }
        ]
      },
      {
        id: "locales-rtl",
        heading: "로케일과 LTR/RTL",
        blocks: [
          {
            kind: "p",
            text: "18개 언어의 기본 라벨 사전을 내장합니다: `ko`, `en`, `ja`, `zh-CN`, `zh-TW`, `es`, `fr`, `de`, `pt`, `it`, `ru`, `ar`, `he`, `fa`, `th`, `vi`, `tr`, `hi`. 그 외 로케일은 영어 라벨을 사용하며 모든 문구는 `labels`로 재정의할 수 있습니다."
          },
          {
            kind: "ul",
            items: [
              '`dir`은 로케일(아랍어, 히브리어, 페르시아어, 우르두어 등)에서 자동 감지하며 `dir="ltr"` / `dir="rtl"`로 강제할 수 있습니다.',
              "방향은 트리거 래퍼, `PopoverContent` / `DialogContent`, Radix `DirectionProvider`까지 전달되며 간격은 CSS 논리 속성을 사용하고 달력 화살표는 좌우 반전됩니다.",
              "숫자 시간 입력란, 시간 컬럼, `DateTimeField` 세그먼트는 숫자 순서가 뒤바뀌지 않도록 LTR을 유지합니다.",
              "`weekendDays` 기본값은 `Intl.Locale`의 CLDR 주말을 따릅니다(예: 이란은 금요일, 사우디·알제리는 금·토, UAE는 토·일). 지원하지 않으면 정적 표를 사용합니다.",
              "`getLocaleDefaultNumerals(locale)`는 `numerals` prop에 전달할 로케일 기본 숫자 표기를 반환합니다.",
              "시간 입력란과 `DateTimeField`는 아랍-인도, 페르시아, 태국, 전각 등 현지 숫자를 받으며 `normalizeLocalizedDigits`로 ASCII 변환할 수 있습니다.",
              "아랍어처럼 긴 그레고리력 요일명은 좁은 표기로 보여 줍니다.",
              "`close` 라벨은 다이얼로그 닫기 버튼용으로 현지화됩니다. 내장 피커는 이 버튼을 숨깁니다.",
              '`dateOrder="auto"`를 사용하면 `DateTimeField`의 연·월·일 순서가 로케일 표기를 따릅니다.'
            ]
          }
        ]
      },
      {
        id: "motion",
        heading: "모션과 동작 줄이기",
        blocks: [
          {
            kind: "p",
            text: "`DateTimePicker`, `DateTimeRangePicker`, 각 패널에 `motion`을 전달하세요. 모두 CSS로 구현해 런타임 의존성이 늘지 않습니다."
          },
          {
            kind: "table",
            headers: ["motion", "지속 시간", "동작"],
            rows: [
              ["default", "180ms", "부드러운 ease-out 곡선의 페이드·확대·슬라이드."],
              [
                "spring",
                "260ms",
                "오버레이 등장과 날짜 선택에 물리 기반 `linear()` 스프링을 적용하며 `cubic-bezier`로 폴백합니다."
              ],
              ["subtle", "130ms", "확대를 줄이고 오버레이 슬라이드를 없앤 짧은 `ease-out` 모션."],
              ["none", "0ms", "피커 내부의 애니메이션과 전환을 모두 끕니다."]
            ]
          },
          {
            kind: "ul",
            items: [
              "키프레임 애니메이션은 불투명도와 변형 속성(`transform`, `translate`, `scale`)만 움직이므로 레이아웃을 다시 계산하지 않습니다.",
              "월을 이동하면 달력 그리드가 이동 방향으로 슬라이드하며, RTL 배치에서는 좌우가 반전됩니다.",
              "`prefers-reduced-motion: reduce`에서는 슬라이드·확대·스프링을 제거하고 짧은 페이드와 색상 변화만 남기며, 시간 컬럼은 부드러운 스크롤 없이 바로 이동합니다.",
              "인라인 `--dtp-motion-duration`, `--dtp-motion-ease`는 `default`, `spring`, `subtle`의 기본 타이밍보다 우선합니다. 단, `spring`의 `linear()` 곡선에는 `--dtp-motion-ease`가 적용되지 않습니다."
            ]
          },
          {
            kind: "p",
            text: "v1.6.0에서는 몇 개의 `data-*` 속성 위에 순수 CSS로 다음 마감 효과를 추가했습니다."
          },
          {
            kind: "ul",
            items: [
              "오전/오후 토글과 `DateTimeRangePicker` 시작/종료 탭의 슬라이딩 알약 표시(`::before` + `data-active-index`, RTL 반전).",
              "종료일을 고르는 동안 앞뒤 방향 모두 표시되는 범위 호버 미리보기 띠(`data-range-preview`, `data-range-preview-end`).",
              "시간 스크롤 컬럼의 위·아래 가장자리 페이드(`mask-image` + `scroll-padding-block`)와 근접 스크롤 스냅.",
              "달력 화살표는 호버 시 개별 `translate` 속성으로 살짝 움직여 `rtl:rotate-180`과 함께 동작합니다.",
              "초기화 버튼 등장(`dtp-clear-in`), 열린 트리거의 테두리 강조, 오버레이 내부의 은은한 순차 등장(`0 / 20 / 40ms`, `subtle`·`none` 제외).",
              "거부되거나 범위로 보정된 시간 입력은 `TimePickerPanel`과 `DateTimeField`가 살짝 흔들립니다(`data-invalid-shake`).",
              "`640px` 미만에서는 다이얼로그가 하단 시트 모션으로 열리고 닫힙니다."
            ]
          },
          {
            kind: "code",
            title: "MotionPicker.tsx",
            code: `<DateTimePicker motion="spring" />

<DateTimePicker
  style={{ "--dtp-motion-duration": "360ms" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "keyboard",
        heading: "키보드 및 경계값 동작",
        blocks: [
          {
            kind: "ul",
            items: [
              '`HH` / `mm` 숫자 입력란(`inputMode="numeric"`)에 직접 입력할 수 있으며, 유효 범위를 벗어난 임시 입력은 `blur` 시 이전 유효값으로 복원됩니다.',
              "`ArrowUp` / `ArrowDown` 키로 시·분을 `minuteStep` 단위로 순환 증감합니다.",
              "`DateTimeField`에서 첫 번째 `Escape`는 확정하지 않은 입력을 취소합니다.",
              "`timeZone` 사용 시 서머타임으로 건너뛴 시간은 앞으로 보정하고, 반복되는 시간은 값의 기존 오프셋을 유지합니다.",
              "`Escape` 또는 외부 영역 클릭 시 `onChange`를 호출하지 않고 오버레이를 닫습니다.",
              "정오(`12:00 PM`)와 자정(`12:00 AM`)이 12/24시간제 사이에서 오차 없이 변환되며 초·밀리초는 항상 `0`으로 정규화됩니다."
            ]
          }
        ]
      },
      {
        id: "domain-utils",
        heading: "순수 도메인 유틸리티",
        blocks: [
          {
            kind: "p",
            text: "패키지 루트에서 함께 제공하는 컴포넌트·유틸: `DateTimePicker`, `DateTimePickerPanel`, `DateTimeRangePicker`, `DateTimeRangePickerPanel`, `DateTimeMultiplePicker`, `DateTimeMultiplePickerPanel`, `TimePicker`, `DateTimeField`, `TimePickerPanel`, `createDefaultDateTimePresets`, `keepOverlayOpenForQuickJump`, `useResolvedOverlayMode`, `isKoreanLocale`, `isValidDate`, `normalizeToMinute`, `normalizeToGranularity`, `normalizeDateTimeRange`, `getMeridiem`, `getDisplayHour`, `setHourInCycle`, `setMinutesValue`, `setSecondsValue`, `toggleMeridiem`, `mergeDatePreserveTime`, `normalizeMinuteStep`, `generateHourOptions`, `generateMinuteOptions`, `generateSecondOptions`, `parseTimeSegmentInput`, `stepTimeSegment`, `clampDateTime`, `isDateDisabled`, `isTimeDisabled`, `isMinuteDisabled`, `isHourDisabled`, `isMeridiemDisabled`, `getTimeZoneShortName`, `toZonedWallDate`, `fromZonedWallDate`, `formatDateTimeDisplay`, `padTwoDigits`, `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDefaultCalendar`, `getLocaleDefaultNumerals`, `normalizeLocalizedDigits`, `getLocaleDateSegmentOrder`, `getCalendarDateParts`, `getCalendarMonthsInYear`, `getCalendarDaysInMonth`, `getCalendarMonthNumber`, `setCalendarDatePart`, `stepCalendarDatePart`, `buildCalendarLocaleTag`, `createCalendarDateLibOverrides`, `createCalendarFormatters`, `isDateTimeDisabled`. 컴포넌트가 아닌 헬퍼는 서버 안전 서브패스 `@blueheartsworkshop/date-time-picker/utils`에서도 임포트할 수 있습니다."
          }
        ]
      },
      {
        id: "time-and-multiple-pickers",
        heading: "TimePicker & DateTimeMultiplePicker",
        blocks: [
          {
            kind: "p",
            text: '`TimePicker`는 자체 오버레이를 가진 시간 전용 트리거입니다. `DateTimeMultiplePicker`는 여러 날짜를 선택하며, `DateTimeMultiplePickerPanel`은 오버레이 없는 같은 선택기입니다. 두 피커는 오버레이 props `mode`(`"popover"`(기본), `"dialog"`, `"auto"`), `desktopModeMediaQuery`, `open` / `defaultOpen` / `onOpenChange` / `onClose`, `placeholder`, `clearable`, `disabled`, `readOnly`, `id`, `name`, `required`를 공유하고 `ref`를 트리거 버튼에 전달합니다.'
          },
          {
            kind: "table",
            headers: ["TimePicker prop", "타입", "기본값", "설명"],
            rows: [
              [
                "value / defaultValue / onChange",
                "Date | null",
                "defaultValue: null",
                "제어 / 비제어 값. `Date`의 시간을 편집합니다."
              ],
              [
                "needConfirm",
                "boolean",
                "true",
                "확인 전까지 임시 값이며 취소하면 버립니다. `false`이면 선택 즉시 반영하고 푸터를 숨깁니다."
              ],
              ["hourCycle", "12 | 24", "12", "오전/오후 또는 24시간제."],
              ["minuteStep / secondStep", "number", "1", "분·초 컬럼의 간격."],
              ["showSeconds", "boolean", "false", "초를 추가하고 초 단위를 사용합니다."],
              [
                "hideMinutes",
                "boolean",
                "false",
                "시 단위 선택. 값 단위는 `showSeconds`가 우선하므로 함께 사용하지 마세요."
              ],
              ["timePickerStyle", '"list" | "wheel"', '"list"', "스크롤 목록 또는 scroll-snap 휠."],
              [
                "presets",
                "DateTimePickerPreset[]",
                "-",
                "`{ label, value }` 버튼. `value`는 `Date` 또는 `(now: Date) => Date`. `needConfirm`일 때는 임시 값만 바꿉니다."
              ],
              [
                "minDate / maxDate / disabledTime",
                "Date / (date: Date) => boolean",
                "-",
                "범위와 판별 함수. 선택할 수 없는 항목과 프리셋은 비활성화합니다."
              ],
              [
                "timeZone / showTimeZone",
                "string / boolean",
                "- / false",
                "시계에 적용할 IANA 타임존과 트리거의 약어 표시."
              ],
              [
                "locale / dir / labels",
                "Locale / TextDirection / TimePickerLabels",
                "ko / 로케일 자동 / 자동",
                "언어, 방향, 라벨 재정의."
              ],
              [
                "nowProvider",
                "() => Date",
                "() => new Date()",
                "빈 상태의 임시 값과 프리셋에 쓰는 시계."
              ],
              [
                "name / required",
                "string / boolean",
                "- / false",
                "ISO 문자열을 담은 hidden input 하나를 제출하며 기본 폼 검증에 참여합니다."
              ]
            ]
          },
          {
            kind: "code",
            title: "MeetingTimeForm.tsx",
            code: `import { useState } from "react";
import { TimePicker } from "@blueheartsworkshop/date-time-picker";

export function MeetingTimeForm() {
  const [value, setValue] = useState<Date | null>(null);

  return (
    <form>
      <label htmlFor="meeting-time">회의 시간</label>
      <TimePicker
        id="meeting-time"
        name="meetingTime"
        required
        clearable
        value={value}
        onChange={setValue}
        mode="auto"
        timePickerStyle="wheel"
        showSeconds
        minuteStep={5}
        secondStep={15}
        needConfirm
        presets={[
          {
            label: "09:00",
            value: now => new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9)
          }
        ]}
      />
      {/* 시 단위, 24시간제 */}
      <TimePicker name="pickupHour" hideMinutes hourCycle={24} />
      <button type="submit">저장</button>
    </form>
  );
}`
          },
          {
            kind: "table",
            headers: ["DateTimeMultiplePicker prop", "타입", "기본값", "설명"],
            rows: [
              [
                "value / defaultValue",
                "Date[]",
                "[]",
                "날짜당 하나씩, 선택한 순서로 담깁니다. 중복 날짜는 제거합니다."
              ],
              [
                "onChange",
                "(dates: Date[]) => void",
                "-",
                "날짜 추가·제거, 공통 시간 변경 때마다 확인 전에도 호출합니다."
              ],
              [
                "onConfirm / onCancel",
                "(dates: Date[]) => void / () => void",
                "-",
                "푸터 동작. 둘 다 오버레이를 닫으며, 취소는 이미 `onChange`로 전달한 변경을 되돌리지 않습니다."
              ],
              [
                "minSelected / maxSelected",
                "number",
                "0 / Infinity",
                "최소 미만이면 확인을 비활성화하고 그 이하로는 제거할 수 없으며, 최대를 넘겨 추가할 수 없습니다."
              ],
              [
                "showTime",
                "boolean",
                "false",
                "선택한 모든 날짜에 적용하는 공통 시간 패널. 끄면 각 날짜는 하루의 시작 시각입니다."
              ],
              [
                "hourCycle / minuteStep / showSeconds / timePickerStyle",
                "시간 패널 props",
                '12 / 1 / false / "list"',
                "공통 시간 패널 설정."
              ],
              ["quickJump", "boolean", "false", "달력 제목에서 월·연도 그리드로 전환합니다."],
              [
                "calendar / numerals / locale / timeZone",
                "달력 props",
                '"gregory" / - / ko / -',
                "달력 체계, 숫자 표기, 언어, 타임존."
              ],
              [
                "minDate / maxDate / disablePast / disableFuture / disabledDate",
                "제약",
                "-",
                "선택 가능한 날짜와 시간을 제한합니다."
              ],
              [
                "showFooter / showActions",
                "boolean",
                "true",
                "패널 전용. 취소·확인 버튼은 `onCancel` / `onConfirm`을 전달할 때 표시합니다."
              ],
              [
                "name / required",
                "string / boolean",
                "- / false",
                "오버레이 피커 전용. 날짜마다 hidden `<input name>`(ISO 문자열) 하나. `required`는 날짜 1개 이상만 요구하며 `minSelected`는 검사하지 않습니다."
              ]
            ]
          },
          {
            kind: "code",
            title: "ShiftForm.tsx",
            code: `import { useState } from "react";
import {
  DateTimeMultiplePicker,
  DateTimeMultiplePickerPanel
} from "@blueheartsworkshop/date-time-picker";
import { ko } from "date-fns/locale";

export function ShiftForm() {
  const [dates, setDates] = useState<Date[]>([]);

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        // 선택한 날짜마다 ISO 문자열 하나
        console.log(new FormData(event.currentTarget).getAll("shift"));
      }}
    >
      <DateTimeMultiplePicker
        name="shift"
        required
        value={dates}
        onChange={setDates}
        locale={ko}
        minSelected={2}
        maxSelected={5}
        showTime
        minuteStep={30}
        quickJump
      />
      <button type="submit">저장</button>

      {/* 오버레이 없는 인라인 패널 */}
      <DateTimeMultiplePickerPanel
        value={dates}
        onChange={setDates}
        locale={ko}
        showFooter={false}
      />
    </form>
  );
}`
          }
        ]
      },
      {
        id: "multi-framework",
        heading: "멀티 프레임워크 패키지",
        blocks: [
          {
            kind: "p",
            text: "ESM 워크스페이스 패키지 4종으로 React 밖에서도 피커 로직을 사용합니다. 어댑터는 `@blueheartsworkshop/date-time-core`에 의존하며 React 패키지와 그 스타일시트를 사용하지 않습니다."
          },
          {
            kind: "table",
            headers: ["패키지", "주요 API", "비고"],
            rows: [
              [
                "@blueheartsworkshop/date-time-core",
                "DateTimeController, getCalendarGrid()",
                "무의존성. 15종 달력과 IANA 타임존."
              ],
              [
                "@blueheartsworkshop/date-time-picker-wc",
                "defineDateTimePickerElements()",
                "light DOM의 `<dtp-date-time-picker>`, `<dtp-time-picker>`."
              ],
              [
                "@blueheartsworkshop/date-time-picker-vue",
                "DateTimePicker, TimePicker, useDateTimePicker()",
                "Vue 3.4+, `v-model`."
              ],
              [
                "@blueheartsworkshop/date-time-picker-svelte",
                "createDateTimePickerStore(), dateTimePicker",
                "Svelte 4/5 스토어와 액션."
              ]
            ]
          },
          {
            kind: "code",
            title: "Terminal",
            code: `# Core (DateTimeController)
pnpm add @blueheartsworkshop/date-time-core

# Web Components
pnpm add @blueheartsworkshop/date-time-picker-wc

# Vue 3.4+
pnpm add @blueheartsworkshop/date-time-picker-vue vue

# Svelte 4 / 5
pnpm add @blueheartsworkshop/date-time-picker-svelte svelte`
          },
          {
            kind: "p",
            text: "Core: 값은 절대 시각이고 달력 날짜와 시계 필드는 `timeZone`의 벽시계 시간입니다. 제약에 걸린 동작은 `false`를 반환합니다. `autoConfirm: false`이면 `confirm()` 전까지 `draft`에 머물고 `reset()`으로 버립니다."
          },
          {
            kind: "code",
            title: "core.ts",
            code: `import { DateTimeController } from "@blueheartsworkshop/date-time-core";

const picker = new DateTimeController({
  locale: "ko-KR",
  timeZone: "Asia/Seoul",
  calendar: "gregory",
  autoConfirm: false
});
const unsubscribe = picker.subscribe(({ draft, value }) => console.log(draft, value));

const { caption, weekdays, weeks } = picker.getCalendarGrid();
picker.selectDate(new Date(2026, 4, 15));
picker.setHour(3, "PM");
picker.confirm();
unsubscribe();`
          },
          {
            kind: "p",
            text: "Web Components: SSR에 안전하며 스타일이 없으므로 `[data-dtp-root]`, `[data-dtp-part]`를 대상으로 꾸미세요. 관찰 속성은 `value`, `locale`, `calendar`, `hour-cycle`, `time-zone`, `disabled`이며 나머지는 `element.controller.setOptions()`로 설정합니다. `dtp-change`는 `{ value, iso }`를 전달합니다. `value` 문자열에는 오프셋을 포함하세요. 방향키 그리드 탐색은 구현되어 있지 않습니다."
          },
          {
            kind: "code",
            title: "web-components.ts",
            code: `import { defineDateTimePickerElements } from "@blueheartsworkshop/date-time-picker-wc";

defineDateTimePickerElements();

const element = document.createElement("dtp-date-time-picker");
element.setAttribute("locale", "ko-KR");
element.setAttribute("hour-cycle", "24");
element.setAttribute("time-zone", "Asia/Seoul");
element.controller.setOptions({ minDate: new Date(), minuteStep: 5 });
element.addEventListener("dtp-change", event => {
  const { value, iso } = (event as CustomEvent).detail;
  console.log(value, iso);
});
document.body.append(element, document.createElement("dtp-time-picker"));`
          },
          {
            kind: "p",
            text: "Vue: 컴포넌트는 스타일 없이 제공되며 `update:modelValue`, `change`를 발생시킵니다. `useDateTimePicker()`에 getter를 전달하면 옵션이 반응형으로 유지되고, `value` 키가 있으면 제어 모드가 됩니다. `value`, `formatted`, `grid`는 computed ref입니다."
          },
          {
            kind: "code",
            title: "App.vue",
            code: `<script setup lang="ts">
import {
  DateTimePicker,
  TimePicker,
  useDateTimePicker
} from "@blueheartsworkshop/date-time-picker-vue";
import { ref } from "vue";

const value = ref<Date | null>(null);
const time = ref<Date | null>(null);
const locale = ref("ko-KR");
const { formatted, grid, selectDate } = useDateTimePicker(() => ({ locale: locale.value }));
</script>

<template>
  <DateTimePicker v-model="value" :locale="locale" :hour-cycle="24" />
  <TimePicker v-model="time" :minute-step="5" />

  <p>{{ grid.caption }} {{ formatted }}</p>
  <button type="button" @click="selectDate(new Date())">오늘</button>
</template>`
          },
          {
            kind: "p",
            text: "Svelte: 스토어는 Svelte store 규약을 따릅니다. `use:dateTimePicker` 액션은 `datetime-local`, `date`, 텍스트 입력(`YYYY-MM-DD HH:mm`)을 편집하고 그 외 요소에는 `data-value`를 기록합니다. 액션의 `value` 매개변수로 바꾼 경우를 제외하고 `dtp-change`를 발생시킵니다."
          },
          {
            kind: "code",
            title: "Picker.svelte",
            code: `<script lang="ts">
  import {
    createDateTimePickerStore,
    dateTimePicker
  } from "@blueheartsworkshop/date-time-picker-svelte";

  const picker = createDateTimePickerStore({ locale: "ko-KR" });
</script>

<input
  type="datetime-local"
  use:dateTimePicker={{ store: picker }}
  on:dtp-change={event => console.log(event.detail.iso)}
/>
<button type="button" on:click={() => picker.setMinute(30)}>:30</button>
<p>{$picker.value?.toISOString()}</p>`
          }
        ]
      }
    ]
  },
  "yaml-spec": {
    title: "선언형 YAML / JSON 스펙",
    summary:
      "@blueheartsworkshop/date-time-core/spec(@blueheartsworkshop/date-time-picker에서도 재노출)으로 오버레이 모드, 디자인 토큰, 라벨 오버라이드, 상대 프리셋을 검증된 YAML 또는 JSON으로 정의하세요.",
    sections: [
      {
        id: "overview",
        heading: "개요",
        blocks: [
          {
            kind: "p",
            text: "두 패키지 모두 내장 YAML 파서를 포함하지 않습니다. `yaml`이나 `js-yaml` 같은 별도 파서 또는 `JSON.parse`로 파싱한 뒤 `validateDateTimePickerSpec`이나 `resolveDateTimePickerSpec`에 전달하세요."
          },
          {
            kind: "code",
            title: "picker-spec.yaml",
            code: `# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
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
  confirm: 적용
  cancel: 닫기
presets:
  - id: tomorrow-morning
    label: 내일 아침
    offsetDays: 1
    time: "09:00"
  - id: plus-30m
    label: 30분 뒤
    offsetMinutes: 30`
          }
        ]
      },
      {
        id: "api",
        heading: "내보내기 및 사용법",
        blocks: [
          {
            kind: "table",
            headers: ["내보내기", "시그니처", "설명"],
            rows: [
              [
                "`validateDateTimePickerSpec`",
                "`(input: unknown) => DateTimePickerSpec`",
                "입력을 검증해 정규화된 복사본을 반환하며 실패 시 `DateTimePickerSpecError`를 던집니다."
              ],
              [
                "`resolveDateTimePickerSpec`",
                "`(input: unknown, referenceDate?: Date)`",
                "스펙을 검증하고 상대 `presets`를 `{ id, label, getValue: () => Date }[]`로 컴파일합니다."
              ],
              [
                "`DateTimePickerSpecError`",
                "`class extends Error { readonly issues }`",
                "모든 검증 오류를 `path`, `code`, `message`와 함께 `issues`에 담습니다."
              ]
            ]
          },
          {
            kind: "code",
            title: "ConfiguredPicker.tsx",
            code: `import {
  DateTimePicker,
  DateTimePickerSpecError,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";
import { parse } from "yaml"; // 별도 설치한 YAML 파서

export function ConfiguredPicker({ yamlText }: { yamlText: string }) {
  try {
    const { mode, design, labels, presets } = resolveDateTimePickerSpec(parse(yamlText));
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
      console.error(error.issues);
    }
    throw error;
  }
}`
          }
        ]
      },
      {
        id: "schema",
        heading: "최상위 스키마 필드",
        blocks: [
          {
            kind: "p",
            text: "모든 최상위 필드는 선택 사항(`additionalProperties: false`)입니다. JSON Schema(Draft 2020-12)는 `packages/core/schema/date-time-picker-spec.schema.json`에 포함되어 있습니다."
          },
          {
            kind: "table",
            headers: ["키", "타입 / 허용 값", "비고"],
            rows: [
              ["`version`", "`1`", "선택적 스키마 버전 리터럴."],
              ["`mode`", "`popover` | `dialog` | `auto`", "오버레이 표시 모드."],
              [
                "`design`",
                "`DateTimeDesignSpec`",
                "`variant`, `size`, `radius`, `density`, `theme`, `headerVariant`, `dayShape`, `motion`, `orientation`."
              ],
              [
                "`labels`",
                "`Record<string, string>`",
                "`__proto__`, `constructor`, `prototype` 키를 거부합니다."
              ],
              [
                "`presets`",
                "`DateTimePresetSpec[]`",
                "고유한 비어 있지 않은 `id`, `label`, 선택적 `offsetDays`, `time`(`HH:mm`/`HH:mm:ss`), `offsetMinutes`."
              ]
            ]
          },
          {
            kind: "p",
            text: "상대 프리셋은 해석 시점에 `referenceDate ?? new Date()`를 한 번 캡처하고 `Math.trunc(offsetDays)`, 로컬 `time`, 경과 `offsetMinutes` 순으로 적용합니다. YAML의 `time` 값은 문자열로 유지되도록 따옴표로 감싸세요."
          }
        ]
      }
    ]
  },
  theming: {
    title: "테마와 다크 모드",
    summary:
      "공개 --dtp-* CSS 변수, 10종 내장 OKLCH 프리셋, 5종 외형 variant, 레이아웃 축, Radix 포털 다크 모드 적용 가이드입니다.",
    sections: [
      {
        id: "stylesheet",
        heading: "스타일시트 불러오기",
        blocks: [
          {
            kind: "p",
            text: "앱 진입점에서 배포된 스타일시트를 한 번 임포트하세요. Tailwind Preflight를 포함하지 않고 `:root` / `.dark` 토큰을 선언하지 않습니다. `--dtp-*` 변수는 shadcn 토큰 이름을 폴백으로 쓰며 그 기본값은 피커의 `[data-slot]` 요소(`popover-content`, `dialog-content` 포함)에 선언됩니다. 따라서 `:root`의 shadcn 토큰은 상속되지 않으므로 브랜드 색은 `--dtp-*`로 지정하세요."
          },
          {
            kind: "code",
            title: "main.tsx",
            code: `import "@blueheartsworkshop/date-time-picker/styles.css";`
          }
        ]
      },
      {
        id: "presets",
        heading: "내장 테마 및 밀도 프리셋",
        blocks: [
          {
            kind: "p",
            text: "라이트·다크 대비가 조정된 10종 OKLCH 프리셋이 `styles.css`에 기본 포함됩니다. `theme` / `variant` / `density` prop으로 전달하면 Radix 포털까지 자동으로 적용됩니다."
          },
          {
            kind: "table",
            headers: ["프리셋 / 클래스", "설명"],
            rows: [
              [
                "neutral / .dtp-theme-neutral",
                "`--primary`·`--border` 토큰을 따르는 기본 뉴트럴 테마."
              ],
              ["ocean / .dtp-theme-ocean", "선명한 블루/시안 강조 팔레트 및 다크 모드 대비 보정."],
              [
                "emerald / .dtp-theme-emerald",
                "에메랄드 그린 강조 팔레트와 부드러운 `0.75rem` 모서리."
              ],
              ["amber / .dtp-theme-amber", "예약·일정 화면에 어울리는 따뜻한 앰버/골드 팔레트."],
              ["rose / .dtp-theme-rose", "코랄/로즈 강조 팔레트와 `0.875rem` 둥근 표면."],
              ["violet / .dtp-theme-violet", "균형 잡힌 라이트·다크 대비의 바이올렛 강조 팔레트."],
              ["teal / .dtp-theme-teal", "대시보드·분석 UI에 어울리는 틸 강조 팔레트."],
              ["slate / .dtp-theme-slate", "밀도 높은 운영 도구용 쿨 슬레이트 뉴트럴 팔레트."],
              ["sunset / .dtp-theme-sunset", "따뜻한 코랄-오렌지 선셋 강조 팔레트."],
              ["midnight / .dtp-theme-midnight", "다크 우선 환경에 맞춘 딥 인디고 강조 팔레트."],
              [
                "compact / .dtp-density-compact",
                "좁은 사이드바·백오피스용(`1.75rem` 셀, `2rem` 트리거, `11.5rem` 스크롤 높이)."
              ]
            ]
          }
        ]
      },
      {
        id: "css-tokens",
        heading: "전체 --dtp-* 커스텀 프로퍼티",
        blocks: [
          {
            kind: "table",
            headers: ["변수", "기본 폴백", "역할"],
            rows: [
              ["--dtp-bg", "var(--background)", "트리거 버튼 및 시간 목록 배경색."],
              ["--dtp-fg", "var(--foreground)", "기본 텍스트 색상."],
              ["--dtp-surface", "var(--popover)", "오버레이 및 달력 표면 배경색."],
              ["--dtp-muted", "var(--muted)", "푸터 틴트, AM/PM 레일 등 보조 배경색."],
              ["--dtp-muted-fg", "var(--muted-foreground)", "placeholder, 요일 헤더, 입력 라벨."],
              ["--dtp-border", "var(--border)", "테두리, 구분선, 오버레이 외곽선."],
              ["--dtp-accent", "var(--primary)", "헤더 바, 선택 날짜, 활성 시간 버튼, 확인 버튼."],
              [
                "--dtp-accent-fg",
                "var(--primary-foreground)",
                "`--dtp-accent` 위의 텍스트·아이콘."
              ],
              ["--dtp-hover-bg", "var(--accent)", "날짜·트리거·초기화 버튼 호버 배경."],
              ["--dtp-hover-fg", "var(--accent-foreground)", "호버 텍스트 색상."],
              ["--dtp-ring", "var(--ring)", "키보드 포커스 링 색상."],
              ["--dtp-radius", "var(--radius)", "트리거·패널·오버레이 공통 모서리 반경."],
              ["--dtp-trigger-width", "280px", "트리거 최대 너비."],
              ["--dtp-trigger-height", "2.25rem", "트리거 버튼 높이."],
              ["--dtp-cell-size", "2rem", "달력 날짜 버튼 가로·세로 크기."],
              ["--dtp-time-height", "13.5rem", "시·분 스크롤 목록 높이."],
              ["--dtp-shadow", "기본 그림자", "Popover·Dialog 오버레이 그림자."],
              [
                "--dtp-motion-duration",
                "180ms",
                "애니메이션·전환 기본 지속 시간(`spring` 260ms, `subtle` 130ms)."
              ],
              [
                "--dtp-motion-ease",
                "cubic-bezier(0.22, 1, 0.36, 1)",
                "오버레이 등장, 월 전환, 선택 효과의 이징(`subtle`은 `ease-out`)."
              ],
              ["--dtp-font-family", "inherit", "피커 슬롯 전용 글꼴 재정의."]
            ]
          }
        ]
      },
      {
        id: "dark-mode",
        heading: "다크 모드와 Radix 포털",
        blocks: [
          {
            kind: "p",
            text: "Radix `PopoverContent`와 `DialogContent`는 `document.body` 포털에 렌더링되므로 내부 래퍼가 아닌 `<html>`(`document.documentElement`)에 `.dark` 클래스를 토글해야 오버레이 포털까지 다크 테마가 적용됩니다."
          },
          {
            kind: "code",
            title: "theme.ts",
            code: `const isDark = scheme === "dark" || (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.classList.toggle("dark", isDark);
document.documentElement.style.colorScheme = isDark ? "dark" : "light";`
          }
        ]
      }
    ]
  },
  customizing: {
    title: "스타일 커스터마이징",
    summary:
      "classNames prop, 안정적인 [data-slot] 공개 선택자, 커스텀 DayButton 슬롯으로 모든 파트를 세밀하게 꾸미는 방법입니다.",
    sections: [
      {
        id: "three-levels",
        heading: "3단계 커스터마이징 전략",
        blocks: [
          {
            kind: "table",
            headers: ["단계", "적합한 경우", "사용 방법"],
            rows: [
              [
                "1. 프리셋 · 밀도",
                "빠른 브랜드 색상 적용, 컴팩트 사이드바",
                '`theme="ocean"`, `density="compact"`'
              ],
              [
                "2. CSS 변수",
                "정확한 색상·모서리·셀 크기·스크롤 높이",
                "`:root`, 래퍼, `style` prop에 `--dtp-*` 지정"
              ],
              [
                "3. 슬롯 · 선택자",
                "그라데이션, 그림자, 날짜 셀 배지·요금",
                '`classNames`, `[data-slot="..."]`, `components={{ DayButton }}`'
              ]
            ]
          }
        ]
      },
      {
        id: "data-slots",
        heading: "공개 [data-slot] 선택자",
        blocks: [
          {
            kind: "table",
            headers: ["선택자", "대상 요소"],
            rows: [
              ['[data-slot="date-time-picker"]', "트리거 래퍼 루트 요소."],
              ['[data-slot="date-time-picker-trigger"]', "트리거 버튼."],
              ['[data-slot="date-time-picker-clear"]', "초기화(`X`) 버튼."],
              ['[data-slot="date-time-picker-content"]', "Popover/Dialog 포털 내부 패널 래퍼."],
              ['[data-slot="date-time-picker-panel"]', "패널 루트(헤더 + 달력 + 시간 + 푸터)."],
              ['[data-slot="date-time-picker-header"]', "상단 요약 바."],
              ['[data-slot="date-time-picker-calendar"]', "달력 컨테이너."],
              [
                '[data-slot="calendar-day-button"]',
                '개별 날짜 버튼 (`[data-selected="true"]`, `[data-today="true"]`).'
              ],
              ['[data-slot="time-picker-panel"]', "시간 패널 루트."],
              ['[data-slot="time-picker-inputs"]', "`HH` / `mm` 숫자 입력 및 오전/오후 영역."],
              ['[data-slot="time-picker-meridiem"]', "AM/PM 토글 그룹."],
              ['[data-slot="time-picker-columns"]', "시·분 스크롤 목록."],
              ['[data-slot="date-time-picker-footer"]', "하단 현재 / 취소 / 확인 바."]
            ]
          }
        ]
      },
      {
        id: "classnames-recipe",
        heading: "classNames 레시피 (포털 자동 전달)",
        blocks: [
          {
            kind: "code",
            title: "CustomSlots.tsx",
            code: `<DateTimePicker
  theme="ocean"
  density="compact"
  classNames={{
    trigger: "rounded-full px-4 shadow-sm",
    content: "border-2 border-sky-500/40",
    header: "bg-gradient-to-r from-indigo-600 to-sky-500 text-white",
    footer: "bg-slate-50 dark:bg-slate-900"
  }}
  style={{ "--dtp-radius": "0.875rem" } as React.CSSProperties}
/>`
          }
        ]
      },
      {
        id: "day-button-slot",
        heading: "요금·이벤트 점을 표시하는 커스텀 DayButton",
        blocks: [
          {
            kind: "code",
            title: "PriceDayButton.tsx",
            code: `import { CalendarDayButton, DateTimePicker } from "@blueheartsworkshop/date-time-picker";

function PriceDayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const isPromo = props.day.date.getDate() % 4 === 0 && !props.modifiers.outside;
  return (
    <div className="relative flex size-full items-center justify-center">
      <CalendarDayButton {...props} className="pb-2.5" />
      {!props.modifiers.outside && (
        <span className={isPromo ? "absolute bottom-0.5 text-[9px] font-semibold text-emerald-600" : "absolute bottom-0.5 text-[9px] text-muted-foreground"}>
          {isPromo ? "₩45k" : "₩60k"}
        </span>
      )}
    </div>
  );
}

<DateTimePicker
  style={{ "--dtp-cell-size": "2.625rem" } as React.CSSProperties}
  components={{ DayButton: PriceDayButton }}
/>`
          }
        ]
      }
    ]
  },
  testing: {
    title: "테스트와 품질 검증",
    summary:
      "도메인 로직, 로케일 자동 기본값, 테마 포털 전달, 오버레이 동작을 검증하는 BDD·뮤테이션 테스트 및 CI 파이프라인입니다.",
    sections: [
      {
        id: "bdd-testing",
        heading: "Gherkin BDD · 접근성 · 레지스트리 테스트",
        blocks: [
          {
            kind: "p",
            text: "Vitest로 단위·컴포넌트 테스트, `@amiceli/vitest-cucumber` 기반 Gherkin 명세 7개(`tests/features/`), `axe-core` 접근성 감사, `shadcn` 레지스트리 동기화 검증(`tests/specs/`)을 실행합니다."
          },
          {
            kind: "ul",
            items: [
              "`date-time-domain.feature`: Node 환경에서 12/24시간제, 정오/자정 경계값, 윤년, 클램핑, 시간 제약, 단위 정규화, IANA 서머타임(DST) 타임존 변환, 한/영 `formatDateTimeDisplay` 검증.",
              "`date-time-picker-popover.feature` · `date-time-picker-dialog-and-keyboard.feature`: 확인 전 미리보기, 취소 복원, `Dialog`, `hideTrigger`, 키보드 증감·복원, 커스텀 `DayButton`, 포털 전달 검증.",
              '`date-time-picker-enhancements.feature` · `date-time-picker-v12.feature` · `date-time-picker-design.feature`: 프리셋, `needConfirm`, `DateTimeField`, `DateTimeRangePicker`, 초(s)/단위 제어, `mode="auto"`, 10종 테마 및 5종 외형 검증.',
              "`date-time-picker-i18n-rtl.feature` · `calendar-systems.spec.ts`: 로케일 라벨, 달력 체계, 숫자 표기, RTL 동작 검증.",
              "`date-time-picker-a11y.spec.tsx` · `registry.spec.ts`: 전 컴포넌트 `axe-core` ARIA 위반 0건 및 `registry.json` ↔ `public/r/*.json` 동기화 검증."
            ]
          }
        ]
      },
      {
        id: "e2e-testing",
        heading: "Playwright 실브라우저 E2E 테스트",
        blocks: [
          {
            kind: "p",
            text: "`e2e/date-time-picker.e2e.ts`에서 실제 Chromium 브라우저로 Radix 포털 렌더링, 키보드 입력, `Dialog` Escape 닫기, `DateTimeField` 세그먼트 편집, `DateTimeRangePicker` 프리셋, Theme Studio 실제 CSS 계산값, 다크 모드, 한/영 라우팅, `/r/*.json` 엔드포인트, 아랍어·페르시아어 RTL 달력, 일본 연호와 ISO 주차, 모션 프리셋과 방향성 월 전환, `prefers-reduced-motion`, 슬라이딩 알약 표시와 범위 호버 미리보기, 인라인 지속 시간 재정의를 포함한 모바일 시트 다이얼로그 등을 검증합니다(총 15건)."
          }
        ]
      },
      {
        id: "mutation-scores",
        heading: "StrykerJS 뮤테이션 테스트",
        blocks: [
          {
            kind: "p",
            text: "`@stryker-mutator/vitest-runner`와 `@stryker-mutator/typescript-checker`(`break: 80`)로 검증합니다. v1.7.0 뮤테이션 점수는 **도메인 91.52%, `DateTimeField` 89.25%**입니다. 정적 스타일 맵은 `date-time-picker.styles.ts`로 분리해 순수 동작 로직의 검증 강도를 측정합니다."
          }
        ]
      },
      {
        id: "release-pipeline",
        heading: "CI · Pages · npm 릴리스 파이프라인",
        blocks: [
          {
            kind: "ul",
            items: [
              "`ci.yml`: 푸시 및 PR마다 Biome `lint`, `typecheck`, `test:coverage`, `build`, `check:registry`, `pack:check`, `check:packages`(`publint` + `attw`), `size`(`size-limit`), 워크스페이스 패키지 검증(`build:packages` / `typecheck:packages`), 멀티 타임존(`UTC`, `America/Los_Angeles`) 및 React 18 런타임 검증 잡, Playwright Chromium `test:e2e`를 실행합니다.",
              "`mutation.yml`: 도메인 및 UI 대상을 대상으로 매주 StrykerJS 뮤테이션 테스트를 실행합니다.",
              "`check:release`: `lint`, `typecheck`, `test:coverage`, `build`, `check:registry`, `check:packages`, `size`, `pack:check`를 한 번에 점검하는 릴리스 전 통합 게이트입니다.",
              "`deploy-pages.yml`: 한/영 데모·문서 사이트(`/`, `/ko/`, `/docs/*`), `shadcn` 레지스트리(`/r/*.json`), Storybook 11(`/storybook/`)을 `build-pages/`로 조립해 GitHub Pages에 배포합니다.",
              "`release.yml`: `workflow_dispatch` 수동 실행 전용이며 기본값은 dry-run(`publish: false`)입니다. `publish: true` 선택 시 `--provenance`로 npm에 배포하고 `v<version>` 태그·GitHub Release를 생성합니다."
            ]
          }
        ]
      },
      {
        id: "troubleshooting-migration",
        heading: "문제 해결과 마이그레이션 체크리스트",
        blocks: [
          {
            kind: "p",
            text: "빠른 참조: 증상을 찾고, 조치를 수행한 뒤 확인합니다."
          },
          {
            kind: "table",
            headers: ["증상 / 상황", "조치", "확인"],
            rows: [
              [
                "피커에 스타일이 없음(npm 패키지)",
                "앱 진입점에서 `@blueheartsworkshop/date-time-picker/styles.css`를 한 번 임포트합니다. 미리 빌드된 CSS라 Tailwind v4 앱과 Tailwind를 쓰지 않는 앱 모두에서 동작합니다.",
                "달력 그리드와 트리거에 스타일이 적용됩니다."
              ],
              [
                "shadcn 레지스트리 설치 후 테마가 적용되지 않음",
                '전역 CSS에 `@import "./styles/date-time-picker.css";`를 추가합니다(경로는 프로젝트에 맞게 조정).',
                '`theme="ocean"`에서 강조색이 바뀝니다.'
              ],
              [
                "`:root`의 shadcn 토큰이 무시됨(npm 스타일시트)",
                "`--dtp-accent`, `--dtp-radius` 같은 `--dtp-*` 변수를 `:root`, 래퍼, `style` prop에 지정합니다.",
                "트리거와 포털 오버레이 모두 지정한 색을 사용합니다."
              ],
              [
                "서머타임 시작일에 시간이 밀림",
                "정상 동작입니다. 존재하지 않는 벽시계 시간은 오프셋 변화만큼 앞으로 이동합니다. IANA `timeZone`을 전달하세요.",
                "제출된 ISO 문자열을 확인합니다."
              ],
              [
                "서머타임 종료일의 반복 시간",
                "현재 값의 오프셋이 맞으면 유지하고, 그렇지 않으면 먼저 오는 시각을 사용합니다.",
                "값의 UTC 오프셋을 비교합니다."
              ],
              [
                "값이 경계로 보정되거나 거부됨",
                "`minDate` / `maxDate`는 날짜와 시간을 포함한 시각이며 직접 입력한 시간은 경계로 보정될 수 있습니다. `disabledTime`은 거부만 하는 판별 함수로 다른 시간을 고르지 않습니다.",
                "대상 `timeZone`에서 양쪽 경계를 테스트합니다."
              ],
              [
                "Server Component에서 임포트 오류",
                "메인 진입점은 `'use client'`입니다. 피커는 Client Component에서 렌더링하고 서버에서 쓰는 헬퍼는 `@blueheartsworkshop/date-time-picker/utils`에서 임포트합니다.",
                "빌드가 통과하고 함수 props는 클라이언트에만 있습니다."
              ]
            ]
          },
          {
            kind: "code",
            title: "Next.js (App Router)",
            code: `// app/booking/BookingField.tsx
"use client";

import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import "@blueheartsworkshop/date-time-picker/styles.css";

export function BookingField() {
  return <DateTimePicker name="booking" disabledDate={date => date.getDay() === 0} />;
}

// app/booking/page.tsx (Server Component)
import { formatDateTimeDisplay } from "@blueheartsworkshop/date-time-picker/utils";`
          },
          {
            kind: "p",
            text: "`@blueheart0/date-time-picker`에서 마이그레이션:"
          },
          {
            kind: "ul",
            items: [
              "npm 패키지와 `/utils` 서브패스를 포함한 모든 임포트 경로를 바꿉니다.",
              "CSS 임포트를 `@blueheartsworkshop/date-time-picker/styles.css`로 바꿉니다.",
              "shadcn 레지스트리 URL을 `blueheart0.github.io`에서 `https://blueheartsworkshop.github.io/date-time-picker/r/<name>.json`으로 바꿉니다.",
              "워크스페이스 패키지의 `@blueheart0/` 스코프를 `@blueheartsworkshop/`로 바꿉니다.",
              "코드와 lockfile에서 `@blueheart0`를 검색한 뒤 타입 검사, 빌드, 테스트를 실행합니다."
            ]
          },
          {
            kind: "code",
            title: "Terminal",
            code: `# 1. 패키지 교체
pnpm remove @blueheart0/date-time-picker
pnpm add @blueheartsworkshop/date-time-picker

# 2. 임포트 경로 교체
#    "@blueheart0/date-time-picker"            -> "@blueheartsworkshop/date-time-picker"
#    "@blueheart0/date-time-picker/utils"      -> "@blueheartsworkshop/date-time-picker/utils"
#    "@blueheart0/date-time-picker/styles.css" -> "@blueheartsworkshop/date-time-picker/styles.css"

# 3. shadcn 레지스트리 사용자는 새 URL로 다시 추가하고 diff를 검토
npx shadcn@latest add https://blueheartsworkshop.github.io/date-time-picker/r/date-time-picker.json`
          }
        ]
      }
    ]
  }
};

export function getDoc(slug: DocSlug, lang: Lang): DocContent {
  return lang === "ko" ? koDocs[slug] : enDocs[slug];
}
