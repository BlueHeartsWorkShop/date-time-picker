**English** | [한국어](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/svelte/README.ko.md)

# @blueheartsworkshop/date-time-picker-svelte

A headless store and DOM action for Svelte 4 and 5. Use them with native inputs or your own controls.

```sh
pnpm add @blueheartsworkshop/date-time-picker-svelte
```

## Store and shared action

This example uses Svelte's legacy event syntax, supported in Svelte 4 and Svelte 5 legacy components.

```svelte
<script lang="ts">
  import { createDateTimePickerStore, dateTimePicker } from "@blueheartsworkshop/date-time-picker-svelte";

  const picker = createDateTimePickerStore({
    value: new Date("2026-05-15T00:30:00Z"),
    timeZone: "Asia/Seoul",
    hourCycle: 24
  });

  let lastChange = "";
  function record(event: Event) {
    const { iso } = (event as CustomEvent<{ iso: string | null }>).detail;
    lastChange = iso ?? "Cleared";
  }
</script>

<div on:dtp-change={record}>
  <label>Local date and time <input type="datetime-local" use:dateTimePicker={{ store: picker }} /></label>
  <label>Date <input type="date" use:dateTimePicker={{ store: picker }} /></label>
  <label>Date and time text <input type="text" use:dateTimePicker={{ store: picker }} /></label>
  <output use:dateTimePicker={{ store: picker }}>{$picker.value?.toISOString() ?? "No selection"}</output>
  <button type="button" on:click={() => picker.setMinute(45)}>Set minute to 45</button>
  <button type="button" on:click={() => picker.clear()}>Clear</button>
</div>
<p>Last change {lastChange}</p>
```

### Store contract

`createDateTimePickerStore(options?)` takes [core controller options](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md). The store calls each subscriber immediately with the current snapshot and again on every publication. Svelte's `$picker` syntax subscribes and cleans up automatically. Read `$picker.value`, `$picker.draft`, and `$picker.month` and write through the methods.

| API                                                                                                                | Effect                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `subscribe(run)`                                                                                                   | Delivers state and returns an unsubscribe function.                                                             |
| `controller`                                                                                                       | Access the underlying controller for queries like `getCalendarGrid()` and `formatValue()`.                      |
| `setOptions(partial)`, `setValue(value)`                                                                           | Merge options or replace the committed value and draft.                                                         |
| `selectDate(day)`, `setHour(hour, meridiem?)`, `setMinute(minute)`, `setSecond(second)`, `toggleMeridiem(target?)` | Edit wall-clock fields and return whether the candidate was accepted.                                           |
| `setMonth(date)`, `stepMonth(delta)`                                                                               | Change the visible calendar month.                                                                              |
| `clear()`, `confirm()`, `reset()`                                                                                  | Clear, commit, or discard drafts. Use `autoConfirm: false` for explicit confirmation with these store controls. |

### Action contract

`use:dateTimePicker` accepts optional controller options and a `store` parameter. Without a store it creates a private one. With a shared store, supplied options configure that store, and all attached actions reflect the committed value.

| Target                         | Representation and interaction                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `input[type="datetime-local"]` | Displays a local date-time string in the configured zone. Set the input's native `step` as needed when using second granularity. |
| `input[type="date"]`           | Displays the date. Editing it keeps the existing wall-clock time, defaulting to midnight when the store is empty.                |
| `input[type="text"]`           | Displays `YYYY-MM-DD HH:mm` and includes seconds at second granularity.                                                          |
| Other elements                 | The action writes the committed ISO instant to `data-value` or an empty string when cleared. Render visible output yourself.     |

Input edits apply on native `change`. Clearing an enabled input clears the value. Invalid or disabled candidates restore the previous display. The action commits input edits directly to the value, including when the shared store uses draft mode for controller edits.

Each attached node dispatches its own bubbling `dtp-change` event when it observes a changed committed instant. Its detail contains `value: Date | null` and `iso: string | null`. An action's own `value` parameter updates are silent for that action. Shared consumers can still observe the change. The optional action-level `onChange` receives the same committed value as the event. The action manages its subscription and event listener through `update(params?)` and `destroy()`.

## SSR

The package and store can be used on the server. The action runs on mounted nodes in the browser, where it sets input values or `data-value`. Seed store state with an explicit instant and zone for consistent initial output and create the store per component instance.
