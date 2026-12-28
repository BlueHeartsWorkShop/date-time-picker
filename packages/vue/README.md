**English** | [한국어](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/vue/README.ko.md)

# @blueheartsworkshop/date-time-picker-vue

Unstyled Vue 3.4+ date-and-time and time-only components, plus a headless composable.

```sh
pnpm add @blueheartsworkshop/date-time-picker-vue
```

## Components and `v-model`

```vue
<script setup lang="ts">
import { ref } from "vue";
import { DateTimePicker, TimePicker } from "@blueheartsworkshop/date-time-picker-vue";

const appointment = ref<Date | null>(new Date("2026-05-15T00:30:00Z"));
const reminder = ref<Date | null>(new Date("2026-05-15T01:00:00Z"));
const earliest = new Date("2026-05-15T00:00:00Z");
const saved = ref("");
function record(value: Date | null) {
  saved.value = value?.toISOString() ?? "Cleared";
}
</script>

<template>
  <DateTimePicker
    v-model="appointment"
    locale="ko-KR"
    calendar="gregory"
    time-zone="Asia/Seoul"
    :hour-cycle="24"
    :minute-step="15"
    :min-date="earliest"
    @change="record"
  />
  <TimePicker v-model="reminder" time-zone="Asia/Seoul" :hour-cycle="24" />
  <output>{{ saved }}</output>
</template>
```

Both components render inline with native controls. `DateTimePicker` includes a calendar and omits the clock when `granularity="day"`. `TimePicker` edits a full `Date` through clock controls. Style the components with your own CSS using `[data-dtp-root]` and `[data-dtp-part]`.

| Prop                           | Type                                      | Effect                                                                                              |
| ------------------------------ | ----------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `modelValue`                   | `Date \| null`                            | Committed instant. Defaults to `null`. Bind via `v-model`.                                          |
| `locale`                       | `LocaleInput`                             | BCP 47 tag or object with optional `code`.                                                          |
| `calendar`                     | `CalendarSystem`                          | Core calendar ID. The default is `gregory`.                                                         |
| `numerals`                     | `CalendarNumerals`                        | Optional numbering-system override.                                                                 |
| `hourCycle`                    | `12 \| 24`                                | Defaults to `12`. Bind as a number.                                                                 |
| `timeZone`                     | `string`                                  | IANA zone for wall-clock editing. Defaults to host local time.                                      |
| `granularity`                  | `"day" \| "hour" \| "minute" \| "second"` | Edit precision. Default normalization is minute precision. Second precision adds a seconds control. |
| `minuteStep`, `secondStep`     | `number`                                  | Step for option lists, defaulting to 1.                                                             |
| `minDate`, `maxDate`           | `Date`                                    | Inclusive bounds at the configured granularity.                                                     |
| `disablePast`, `disableFuture` | `boolean`                                 | Apply current-time bounds.                                                                          |
| `disabledDate`, `disabledTime` | `(date: Date) => boolean`                 | Return true to reject a wall day or normalized wall time.                                           |
| `disabled`                     | `boolean`                                 | Disables user controls.                                                                             |

| Emit                | Payload        | When                                                                 |
| ------------------- | -------------- | -------------------------------------------------------------------- |
| `update:modelValue` | `Date \| null` | A user action changes the value. Vue uses this event for `v-model`.  |
| `change`            | `Date \| null` | The same committed user change. Use for side effects such as saving. |

Updating `modelValue` from the host synchronizes the picker without emitting either event.

## Headless `useDateTimePicker`

Use a getter to track reactive dependencies. Include a `value` key and write back in `onChange` to synchronize with host state. For a controller-owned value, omit the key and read the returned computed `value`.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { useDateTimePicker } from "@blueheartsworkshop/date-time-picker-vue";

const locale = ref("en-US");
const selected = ref<Date | null>(new Date("2026-05-15T09:00:00Z"));

const { formatted, grid, selectDate, stepMonth } = useDateTimePicker(() => ({
  locale: locale.value,
  value: selected.value,
  timeZone: "UTC",
  hourCycle: 24,
  onChange: (value) => { selected.value = value; }
}));
</script>

<template>
  <button type="button" @click="locale = locale === 'en-US' ? 'ko-KR' : 'en-US'">
    Switch calendar locale
  </button>
  <button type="button" @click="stepMonth(-1)">Previous month</button>
  <span>{{ grid.caption }}</span>
  <button type="button" @click="stepMonth(1)">Next month</button>
  <ul v-for="(week, index) in grid.weeks" :key="index">
    <li v-for="day in week.filter((date) => date.inMonth)" :key="day.date.getTime()">
      <button type="button" :aria-label="day.ariaLabel" :aria-pressed="day.selected"
        :disabled="day.disabled" @click="selectDate(day.date)">{{ day.label }}</button>
    </li>
  </ul>
  <output>{{ formatted }}</output>
</template>
```

| Returned member                                                                                                    | Contract                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `controller`                                                                                                       | Underlying [DateTimeController](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md). |
| `state`                                                                                                            | Shallow ref of the current snapshot with `value`, `draft`, and `month`.                                                    |
| `value`, `formatted`, `grid`                                                                                       | Computed committed instant, formatted string, and calendar grid. Access with `.value` in script.                           |
| `setValue(value)`                                                                                                  | Silent host write accepting a `Date` or `null`.                                                                            |
| `selectDate(day)`, `setHour(hour, meridiem?)`, `setMinute(minute)`, `setSecond(second)`, `toggleMeridiem(target?)` | Wall-clock edit methods returning whether the edit was accepted.                                                           |
| `setMonth(date)`, `stepMonth(delta)`                                                                               | Calendar view navigation.                                                                                                  |
| `clear()`, `confirm()`, `reset()`                                                                                  | Clear, commit or discard a draft according to the controller's `autoConfirm` setting.                                      |
| `dispose()`                                                                                                        | Unsubscribes the composable's controller listener. A Vue setup scope calls this automatically on disposal.                 |

## SSR

The components and composable can run during server rendering. Create the composable in component setup. Use the same seeded value, locale, and explicit zone for the initial render on both sides. A headless calendar with an empty value can use the core `now` option to seed the visible month consistently.
