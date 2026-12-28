**English** | [한국어](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/wc/README.ko.md)

# @blueheartsworkshop/date-time-picker-wc

Light DOM custom elements for a date-and-time picker and a time-only picker.

```sh
pnpm add @blueheartsworkshop/date-time-picker-wc
```

## Register and mount

Put the markup in an HTML page served by your application bundler. Run the registration and setup in the browser entry.

```html
<dtp-date-time-picker id="appointment" value="2026-05-15T09:30:00+09:00"
  locale="ko-KR" calendar="gregory" hour-cycle="24"
  time-zone="Asia/Seoul"></dtp-date-time-picker>
<dtp-time-picker hour-cycle="24" time-zone="Asia/Seoul"></dtp-time-picker>
<output id="saved"></output>
<script type="module" src="/src/main.ts"></script>
```

```ts
import {
  defineDateTimePickerElements,
  type DtpChangeDetail
} from "@blueheartsworkshop/date-time-picker-wc";

defineDateTimePickerElements();

const picker = document.querySelector("dtp-date-time-picker")!;
const output = document.querySelector("output")!;

picker.controller.setOptions({
  minDate: new Date("2026-05-15T09:00:00+09:00"),
  minuteStep: 15,
  disabledTime: (wall) => wall.getHours() < 9 || wall.getHours() >= 18
});

picker.value = new Date("2026-05-15T10:00:00+09:00");
output.textContent = picker.value?.toISOString() ?? "No selection";
picker.addEventListener("dtp-change", (event) => {
  const { iso } = (event as CustomEvent<DtpChangeDetail>).detail;
  output.textContent = iso ?? "No selection";
});
```

`defineDateTimePickerElements(registry?)` registers both tags, using the default custom element registry when omitted. Repeated calls skip registered tags.

## HTML attributes

Both elements observe the same attributes. The date-and-time element adds a calendar. The time-only element edits the clock fields of a date-time value.

| Attribute    | Accepted value                  | Behavior                                                                                                                        |
| ------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `value`      | Date string parseable by `Date` | Seeds or replaces the value. Use an explicit offset or `Z` for an unambiguous instant. Removing the attribute clears the value. |
| `locale`     | BCP 47 string                   | Controls calendar formatting, such as `ko-KR`.                                                                                  |
| `calendar`   | Core `CalendarSystem` ID        | Selects calendar arithmetic and labels, such as `gregory`.                                                                      |
| `hour-cycle` | `"12"` or `"24"`                | Defaults to 12-hour controls.                                                                                                   |
| `time-zone`  | IANA zone                       | Edits wall time in the given zone. Defaults to host local time.                                                                 |
| `disabled`   | Boolean attribute               | Presence disables controls, including `disabled="false"`. Remove it to enable controls.                                         |

## Properties, constraints and events

| API                               | Contract                                                                                                                                                                                                                                                                                                              |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.value`                          | Reads a copy of the committed `Date` or `null`. Writes accept `Date`, string, or `null`. Property writes leave the HTML attribute as declared.                                                                                                                                                                        |
| `.controller.setOptions(partial)` | Set `minDate`, `maxDate`, `disablePast`, `disableFuture`, `disabledDate`, `disabledTime`, `minuteStep`, `granularity`, and other [controller options](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md). Use the attributes for subsequent updates to options they represent. |
| `dtp-change`                      | Bubbling, composed `CustomEvent`. `detail` contains `value: Date \| null` and `iso: string \| null`. Fires on committed user changes such as selecting or clearing.                                                                                                                                                   |

Property and attribute assignments are host updates and do not dispatch `dtp-change`. They can replace the value even when constraints would reject a user edit. The rendered UI uses native buttons and selects with immediate commit. If you set `autoConfirm: false`, provide your own Confirm and Reset controls calling `controller.confirm()` and `controller.reset()`. Keep the element's controller callback intact to retain event dispatch.

## Style and navigate

Supply application CSS. Both elements expose `[data-dtp-root]` and `[data-dtp-part="time"]`. The date-and-time element also exposes `header`, `caption`, and `grid` parts. The light DOM supports ordinary descendant selectors.

```css
dtp-date-time-picker [data-dtp-root] {
  padding: 1rem;
  border: 1px solid currentColor;
}
dtp-date-time-picker [data-dtp-part="header"] {
  display: flex;
  justify-content: space-between;
}
dtp-date-time-picker [data-dtp-part="grid"] button[aria-pressed="true"] {
  font-weight: bold;
  outline: 2px solid currentColor;
}
```

Tab through enabled day buttons and native time selects. The calendar is a table of buttons, so each enabled date is a tab stop.

## SSR

Importing the package on the server is safe. Server markup can contain the custom tags. Register the elements in the browser, where upgrading the elements renders their controls.
