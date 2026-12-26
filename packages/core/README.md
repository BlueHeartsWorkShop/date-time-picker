# @blueheartsworkshop/date-time-core

Zero-dependency ESM core: 15 calendar systems, time zone safe wall-clock utilities and a
framework-agnostic `DateTimeController`.

```ts
import { DateTimeController } from "@blueheartsworkshop/date-time-core";

const picker = new DateTimeController({ locale: "ko-KR", timeZone: "Asia/Seoul" });
const unsubscribe = picker.subscribe(({ value }) => console.log(value?.toISOString()));

picker.selectDate(new Date(2026, 4, 15)); // a calendar day: only year/month/date are read
picker.setHour(3, "PM");
picker.formatValue();
unsubscribe();
```

- Values are instants. Days and clock fields are wall time in `timeZone`.
- Actions return `false` when `minDate`, `maxDate`, `disabledDate`, `disabledTime` and similar constraints reject them.
- With `autoConfirm: false`, edits stay in `draft` until `confirm()`; `reset()` discards them.
- `getCalendarGrid()` returns the caption, weekdays and weeks of the visible month.
- `formatValue()` uses `Intl` and does not accept date-fns format strings.
