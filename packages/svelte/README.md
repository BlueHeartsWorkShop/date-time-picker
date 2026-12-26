# @blueheartsworkshop/date-time-picker-svelte

A Svelte 4/5 compatible store and action written in plain TypeScript.

```svelte
<script lang="ts">
  import { createDateTimePickerStore, dateTimePicker } from "@blueheartsworkshop/date-time-picker-svelte";

  const picker = createDateTimePickerStore({ locale: "ko-KR" });
</script>

<input type="datetime-local" use:dateTimePicker={{ store: picker }} />
<button on:click={() => picker.setMinute(30)}>:30</button>
<p>{$picker.value?.toISOString()}</p>
```

The action dispatches `dtp-change` with `{ value, iso }`. Invalid or disabled input is
reverted.
