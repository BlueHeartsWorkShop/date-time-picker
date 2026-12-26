# @blueheartsworkshop/date-time-picker-wc

SSR-safe Web Components rendered in the light DOM. They ship without styles; target
`[data-dtp-root]` and `[data-dtp-part]`.

```ts
import { defineDateTimePickerElements } from "@blueheartsworkshop/date-time-picker-wc";

defineDateTimePickerElements();
```

```html
<dtp-date-time-picker value="2026-05-15T09:30:00+09:00" locale="ko-KR" calendar="gregory"
  hour-cycle="24" time-zone="Asia/Seoul"></dtp-date-time-picker>
<dtp-time-picker></dtp-time-picker>
```

```ts
element.addEventListener("dtp-change", (event) => {
  const { value, iso } = (event as CustomEvent).detail; // Date | null, string | null
});
element.controller.setOptions({ minDate: new Date(), minuteStep: 5 });
```

Include an offset in `value`; the browser reads strings without one as local time.
Each day is a tab stop; arrow-key grid navigation is not implemented.
