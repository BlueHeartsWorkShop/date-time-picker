[English](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md) | **한국어**

# @blueheartsworkshop/date-time-core

날짜·시간 피커를 만들기 위한 의존성 없는 ESM 패키지입니다. 달력 계산, 시간대 변환, 헤드리스 `DateTimeController`를 제공합니다. 컨트롤 렌더링, 키보드 탐색, 포커스, 음성 안내는 애플리케이션이 담당합니다.

```sh
pnpm add @blueheartsworkshop/date-time-core
```

## 첫 번째 작업: 탐색, 편집, 확정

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

그리드는 `caption`, 7개의 `weekdays`, 그리고 `weeks` 행으로 구성됩니다. 각 셀은 `date`, `label`, `ariaLabel`, `inMonth`, `selected`, `today`, `weekend`, `disabled`를 제공합니다. 셀의 벽시계(wall) 날짜를 그대로 `selectDate`에 전달하세요. 화면에 표시할 텍스트에는 `label`을, 날짜 컨트롤에는 전체 ARIA 레이블을 사용하세요.

## 컨트롤러 옵션

모든 옵션은 선택 사항입니다. 값과 경계는 시점(instant)을 나타냅니다. 달력의 날짜와 시계 필드는 `timeZone`의 벽시계 시간을 사용하며, `timeZone`을 생략하면 호스트의 로컬 시간을 사용합니다.

| 옵션                           | 타입                                      | 기본값 또는 효과                                                                                          |
| ------------------------------ | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `value`                        | `Date \| null`                            | 초기 확정 시점. 누락되었거나 유효하지 않은 날짜는 `null`이 됩니다. 이후 갱신에는 `setValue`를 사용하세요. |
| `locale`                       | `LocaleInput`                             | BCP 47 문자열 또는 선택적 `code`를 가진 객체. 그리드와 표시 형식의 기본값은 `en-US`입니다.                |
| `calendar`                     | `CalendarSystem`                          | 기본값은 `gregory`. 달력 레이블과 월 단위 계산을 제어합니다.                                              |
| `numerals`                     | `CalendarNumerals`                        | 재정의하지 않으면 로케일의 숫자 표기 방식을 따릅니다.                                                     |
| `timeZone`                     | `string`                                  | `Asia/Seoul` 같은 IANA 시간대.                                                                            |
| `hourCycle`                    | `12 \| 24`                                | 기본값은 `12`. 표시와 시간 입력 방식을 제어합니다.                                                        |
| `granularity`                  | `"day" \| "hour" \| "minute" \| "second"` | 기본값은 `minute`. 편집 정규화와 제약 조건 비교 단위를 제어합니다.                                        |
| `minuteStep`, `secondStep`     | `number`                                  | 어댑터가 옵션 목록을 생성할 때 쓰는 힌트. 컨트롤러의 setter는 개별 분·초 값을 그대로 받습니다.            |
| `minDate`, `maxDate`           | `Date`                                    | 설정된 단위(granularity)에서 경계값을 포함하는 범위.                                                      |
| `disablePast`, `disableFuture` | `boolean`                                 | 기준 시각을 기준으로 하한 또는 상한을 좁힙니다.                                                           |
| `now`                          | `Date`                                    | 현재 시각과 상대 경계를 위한 고정 기준. 기본값은 현재 시계입니다.                                         |
| `disabledDate`                 | `(day: Date) => boolean`                  | true를 반환하면 해당 벽시계 날짜를 차단합니다. 그날의 시작 시각을 받습니다.                               |
| `disabledTime`                 | `(date: Date) => boolean`                 | true를 반환하면 정규화된 벽시계 시간을 차단합니다.                                                        |
| `disabled`                     | `boolean`                                 | 선택·편집 동작, 지우기, 확정을 차단합니다. 호스트는 여전히 값을 쓰고 보기(view)를 이동할 수 있습니다.     |
| `autoConfirm`                  | `boolean`                                 | 기본값은 `true`. 확정 전에 초안(draft)을 편집하려면 `false`로 설정하세요.                                 |
| `onChange`                     | `(value: Date \| null) => void`           | 사용자 동작으로 확정 값이 바뀔 때 호출됩니다.                                                             |

## 상태와 메서드

| 상태 필드 | 타입           | 의미                                           |
| --------- | -------------- | ---------------------------------------------- |
| `value`   | `Date \| null` | 확정된 시점.                                   |
| `draft`   | `Date \| null` | 편집 중인 시점.                                |
| `month`   | `Date`         | 현재 표시 중인 달력 월의 첫째 날(벽시계 날짜). |

스냅샷과 그 안의 날짜는 읽기 전용으로 취급하세요. 변경이 발행되면 스냅샷이 교체됩니다. 생성자와 `setValue`는 호스트가 제공한 유효한 날짜를 그대로 받아들입니다. 호스트 값이 편집과 동일한 정책을 만족해야 한다면 별도로 검증하세요. 옵션을 변경해도 기존 값은 유지됩니다.

| 메서드                                   | 결과와 용도                                                                                         |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `new DateTimeController(options?)`       | 독립적인 컨트롤러를 생성합니다.                                                                     |
| `getState()`                             | 현재 스냅샷을 반환합니다.                                                                           |
| `getOptions()`                           | 옵션의 얕은 복사본을 반환합니다.                                                                    |
| `subscribe(listener)`                    | 이후의 스냅샷을 구독하고 구독 해제 함수를 반환합니다.                                               |
| `setOptions(partial)`                    | 옵션을 병합하고 변경이 있으면 발행합니다. 달력이나 시간대가 바뀌면 표시 월을 다시 계산합니다.       |
| `setValue(date)`                         | 확정 값과 초안을 `onChange` 호출 없이 교체합니다. `Date`, `null`, `undefined`를 받습니다.           |
| `selectDate(day)`                        | 초안의 시계 값(비어 있으면 기준 시계)을 유지한 채 벽시계 날짜를 적용합니다.                         |
| `setHour(hour, meridiem?)`               | 설정된 시간제에 맞춰 시를 지정합니다. 12시간제에서 meridiem을 생략하면 기존 오전/오후를 유지합니다. |
| `setMinute(minute)`, `setSecond(second)` | 해당 벽시계 필드를 지정합니다. 초를 유지하려면 second granularity를 사용하세요.                     |
| `toggleMeridiem(target?)`                | `"AM"` 또는 `"PM"`으로 지정하거나, 생략하면 오전/오후를 뒤집습니다.                                 |
| `setMonth(date)`, `stepMonth(delta)`     | 벽시계 날짜가 속한 월을 표시하거나 달력 월 단위로 이동합니다.                                       |
| `clear()`                                | 초안을 지웁니다. 자동 확정이 켜져 있으면 값도 함께 지웁니다.                                        |
| `confirm()`                              | 변경된 초안을 확정하고 `onChange`를 호출합니다.                                                     |
| `reset()`                                | 초안을 버리고, 확정 값이 있으면 그 값의 월로 되돌립니다.                                            |
| `isDateDisabled(day)`                    | 벽시계 달력 날짜가 날짜 수준 제약에 걸리는지 확인합니다.                                            |
| `isTimeDisabled(candidate)`              | 시점이 날짜 및 시간 제약에 걸리는지 확인합니다.                                                     |
| `getWallTime()`                          | 초안 또는 현재 기준 시각을 벽시계 필드로 반환합니다.                                                |
| `formatValue({ showTimeZone }?)`         | 확정된 시점을 `Intl`로 포맷합니다. 값이 비어 있으면 빈 문자열을 반환합니다.                         |
| `getCalendarGrid()`                      | 표시 중인 월을 계산하고 초안 선택을 표시합니다.                                                     |

날짜·시간 편집 메서드는 불리언을 반환합니다. 후보 값은 같은 벽시계 날짜 안에서 유효한 경계로 보정될 수 있습니다. 거부된 동작은 `false`를 반환하며 초안을 그대로 유지합니다.

## 달력, 시간대, 포맷

15개의 달력 ID는 `gregory`, `buddhist`, `japanese`, `roc`, `persian`, `islamic-umalqura`, `islamic-civil`, `islamic-tbla`, `islamic-rgsa`, `hebrew`, `chinese`, `dangi`, `indian`, `ethiopic`, `coptic`입니다.

| Export                                                                                                | 용도                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getCalendarMath(calendar)`, `getCalendarDateParts(date, calendar, localeCode?)`                      | 달력 월을 탐색하고 달력별 날짜 필드를 추출합니다.                                                                                                                               |
| `buildCalendarLocaleTag(code, calendar?, numerals?)`                                                  | `Intl` 포매터용 로케일 태그를 만듭니다.                                                                                                                                         |
| `getLocaleDirection`, `getLocaleWeekendDays`, `getLocaleDateSegmentOrder`, `getLocaleDefaultNumerals` | 로케일에서 표시 설정을 도출합니다.                                                                                                                                              |
| `normalizeLocalizedDigits(text)`                                                                      | 파싱을 위해 지원되는 현지화 숫자를 정규화합니다.                                                                                                                                |
| `toZonedWallDate(instant, zone)`, `fromZonedWallDate(wall, zone, reference?)`                         | 시점과 벽시계 필드 사이를 변환합니다. DST 갭은 오프셋 변화만큼 앞으로 이동합니다. 폴드(fold) 구간에서는 기준 오프셋이 유효하면 그것을 우선하고, 아니면 더 이른 쪽을 사용합니다. |
| `formatDateTimeDisplay`, `getTimeZoneShortName`                                                       | 현지화된 UI 텍스트와 시간대 약칭을 포맷합니다.                                                                                                                                  |
| `toDateTimeInputValue`, `parseDateTimeInput`                                                          | 네이티브 input 형식의 벽시계 문자열을 포맷하고 파싱합니다.                                                                                                                      |
| `getDateTimeBounds`, `isDateTimeDisabled`                                                             | 유효 경계를 구하고 후보 시점이 제약에 걸리는지 확인합니다.                                                                                                                      |

시점을 저장할 때는 `date.toISOString()`을 사용하세요. 약속처럼 시간대가 중요한 경우에는 IANA 시간대를 별도로 저장하세요. 달력과 시계 필드에는 벽시계 날짜 getter를 사용하세요.

## SSR

코어는 브라우저 전역 객체 없이 import할 수 있습니다. 요청마다, 또는 컴포넌트 인스턴스마다 컨트롤러를 생성하세요. 서버 렌더링 결과를 일관되게 유지하려면 서버와 클라이언트에서 동일한 `value`, `now`, `locale`, `timeZone`을 지정하고, `Intl` 데이터가 호환되는 런타임을 사용하세요.

## YAML 및 JSON 설정

YAML이나 JSON을 객체로 파싱한 뒤 `@blueheartsworkshop/date-time-core/spec`의
`validateDateTimePickerSpec` 또는 `resolveDateTimePickerSpec`에 전달하세요.
편집기 검증에는 패키지에 포함된 [JSON Schema](schema/date-time-picker-spec.schema.json)를 사용하세요.

```yaml
version: 1
mode: popover
design:
  theme: ocean
labels:
  confirm: 적용
presets:
  - id: tomorrow
    label: 내일 아침
    offsetDays: 1
    time: "09:00"
```

`resolveDateTimePickerSpec`은 기준 날짜 또는 설정을 해석할 때의 현재 시각을 사용하며,
`getValue()`로 날짜를 반환하는 프리셋을 생성합니다. 로컬 달력의 날짜 오프셋(소수부 버림),
지정한 로컬 시간, 경과 분을 순서대로 적용합니다. 설정이 잘못되면
`DateTimePickerSpecError`의 `issues`에서 필드 경로를 확인할 수 있습니다.
