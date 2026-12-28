[English](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/wc/README.md) | **한국어**

# @blueheartsworkshop/date-time-picker-wc

날짜·시간 피커와 시간 전용 피커를 위한 Light DOM 커스텀 엘리먼트입니다.

```sh
pnpm add @blueheartsworkshop/date-time-picker-wc
```

## 등록과 마운트

애플리케이션 번들러가 제공하는 HTML 페이지에 마크업을 넣고, 브라우저 엔트리에서 등록과 설정을 실행하세요.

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

`defineDateTimePickerElements(registry?)`는 두 태그를 등록하며, 생략하면 기본 커스텀 엘리먼트 레지스트리를 사용합니다. 반복 호출해도 이미 등록된 태그는 건너뜁니다.

## HTML 속성

두 엘리먼트는 동일한 속성을 관찰합니다. 날짜·시간 엘리먼트는 달력을 추가로 제공합니다. 시간 전용 엘리먼트는 날짜-시간 값의 시계 필드를 편집합니다.

| 속성         | 허용 값                             | 동작                                                                                                                            |
| ------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `value`      | `Date`가 파싱할 수 있는 날짜 문자열 | 값을 초기화하거나 교체합니다. 모호하지 않은 시점이 되도록 명시적 오프셋 또는 `Z`를 사용하세요. 속성을 제거하면 값이 지워집니다. |
| `locale`     | BCP 47 문자열                       | `ko-KR`처럼 달력 포맷을 제어합니다.                                                                                             |
| `calendar`   | 코어 `CalendarSystem` ID            | `gregory`처럼 달력 계산과 레이블을 선택합니다.                                                                                  |
| `hour-cycle` | `"12"` 또는 `"24"`                  | 기본값은 12시간제 컨트롤입니다.                                                                                                 |
| `time-zone`  | IANA 시간대                         | 지정한 시간대의 벽시계 시간을 편집합니다. 기본값은 호스트 로컬 시간.                                                            |
| `disabled`   | 불리언 속성                         | 속성이 있으면(`disabled="false"` 포함) 컨트롤이 비활성화됩니다. 활성화하려면 속성을 제거하세요.                                 |

## 프로퍼티, 제약, 이벤트

| API                               | 규약                                                                                                                                                                                                                                                                                                             |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.value`                          | 확정된 `Date` 또는 `null`의 복사본을 읽습니다. 쓰기는 `Date`, 문자열, `null`을 받습니다. 프로퍼티로 쓰더라도 HTML 속성은 선언된 그대로 유지됩니다.                                                                                                                                                               |
| `.controller.setOptions(partial)` | `minDate`, `maxDate`, `disablePast`, `disableFuture`, `disabledDate`, `disabledTime`, `minuteStep`, `granularity` 등 다른 [컨트롤러 옵션](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md)을 설정합니다. 속성으로 표현되는 옵션을 이후에 갱신할 때는 속성을 사용하세요. |
| `dtp-change`                      | 버블링되고 composed인 `CustomEvent`. `detail`에는 `value: Date \| null`과 `iso: string \| null`이 들어 있습니다. 선택이나 지우기 같은 확정된 사용자 변경 시 발생합니다.                                                                                                                                          |

프로퍼티와 속성 할당은 호스트 갱신이며 `dtp-change`를 발생시키지 않습니다. 사용자 편집이라면 제약 조건이 거부했을 값도 이 방식으로는 교체할 수 있습니다. 렌더링된 UI는 즉시 확정되는 네이티브 버튼과 select를 사용합니다. `autoConfirm: false`로 설정하면 `controller.confirm()`과 `controller.reset()`을 호출하는 확인·초기화 컨트롤을 직접 제공해야 합니다. 이벤트 발생을 유지하려면 엘리먼트의 컨트롤러 콜백을 그대로 두세요.

## 스타일과 탐색

애플리케이션 CSS를 직접 작성하세요. 두 엘리먼트 모두 `[data-dtp-root]`와 `[data-dtp-part="time"]`을 제공합니다. 날짜·시간 엘리먼트는 `header`, `caption`, `grid` 파트도 추가로 제공합니다. Light DOM이므로 일반적인 자손 선택자를 사용할 수 있습니다.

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

Tab 키로 활성화된 날짜 버튼과 네이티브 시간 select를 차례로 이동할 수 있습니다. 달력은 버튼으로 이루어진 테이블이므로 활성화된 각 날짜가 하나의 탭 정지 지점이 됩니다.

## SSR

서버에서 패키지를 import해도 안전합니다. 서버 마크업에 커스텀 태그를 포함할 수 있습니다. 엘리먼트는 브라우저에서 등록하세요. 엘리먼트가 업그레이드되면서 컨트롤이 렌더링됩니다.
