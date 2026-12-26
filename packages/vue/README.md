# @blueheartsworkshop/date-time-picker-vue

Vue 3.4+ components and a composable. The components ship without styles.

```vue
<script setup lang="ts">
import { DateTimePicker } from "@blueheartsworkshop/date-time-picker-vue";
import { ref } from "vue";

const value = ref<Date | null>(null);
</script>

<template>
  <DateTimePicker v-model="value" locale="ko-KR" time-zone="Asia/Seoul" :hour-cycle="24" />
</template>
```

```ts
const { value, formatted, grid, selectDate, setHour } = useDateTimePicker(() => ({
  locale: locale.value
}));
```
