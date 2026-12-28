[English](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/vue/README.md) | **한국어**

# @blueheartsworkshop/date-time-picker-vue

스타일이 없는 Vue 3.4+ 날짜·시간 컴포넌트와 시간 전용 컴포넌트, 그리고 헤드리스 컴포저블을 제공합니다.

```sh
pnpm add @blueheartsworkshop/date-time-picker-vue
```

## 컴포넌트와 `v-model`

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

두 컴포넌트 모두 네이티브 컨트롤을 사용해 인라인으로 렌더링됩니다. `DateTimePicker`는 달력을 포함하며 `granularity="day"`일 때는 시계를 생략합니다. `TimePicker`는 시계 컨트롤로 전체 `Date`를 편집합니다. `[data-dtp-root]`와 `[data-dtp-part]`를 사용해 직접 작성한 CSS로 스타일을 지정하세요.

| Prop                           | 타입                                      | 효과                                                                                 |
| ------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `modelValue`                   | `Date \| null`                            | 확정된 시점. 기본값은 `null`. `v-model`로 바인딩합니다.                              |
| `locale`                       | `LocaleInput`                             | BCP 47 태그 또는 선택적 `code`를 가진 객체.                                          |
| `calendar`                     | `CalendarSystem`                          | 코어 달력 ID. 기본값은 `gregory`.                                                    |
| `numerals`                     | `CalendarNumerals`                        | 선택적 숫자 체계 재정의.                                                             |
| `hourCycle`                    | `12 \| 24`                                | 기본값은 `12`. 숫자로 바인딩하세요.                                                  |
| `timeZone`                     | `string`                                  | 벽시계 편집에 사용할 IANA 시간대. 기본값은 호스트 로컬 시간.                         |
| `granularity`                  | `"day" \| "hour" \| "minute" \| "second"` | 편집 정밀도. 기본 정규화는 분 단위입니다. 초 단위로 설정하면 초 컨트롤이 추가됩니다. |
| `minuteStep`, `secondStep`     | `number`                                  | 옵션 목록의 간격. 기본값은 1.                                                        |
| `minDate`, `maxDate`           | `Date`                                    | 설정된 단위에서 경계값을 포함하는 범위.                                              |
| `disablePast`, `disableFuture` | `boolean`                                 | 현재 시각 기준 경계를 적용합니다.                                                    |
| `disabledDate`, `disabledTime` | `(date: Date) => boolean`                 | true를 반환하면 벽시계 날짜 또는 정규화된 벽시계 시간을 거부합니다.                  |
| `disabled`                     | `boolean`                                 | 사용자 컨트롤을 비활성화합니다.                                                      |

| Emit                | 페이로드       | 발생 시점                                                               |
| ------------------- | -------------- | ----------------------------------------------------------------------- |
| `update:modelValue` | `Date \| null` | 사용자 동작으로 값이 바뀔 때. Vue는 이 이벤트를 `v-model`에 사용합니다. |
| `change`            | `Date \| null` | 동일한 확정 사용자 변경. 저장 같은 부수 효과에 사용하세요.              |

호스트에서 `modelValue`를 갱신하면 어느 이벤트도 발생시키지 않고 피커가 동기화됩니다.

## 헤드리스 `useDateTimePicker`

반응형 의존성을 추적하려면 getter를 사용하세요. 호스트 상태와 동기화하려면 `value` 키를 포함하고 `onChange`에서 다시 써 주세요. 컨트롤러가 값을 소유하게 하려면 키를 생략하고 반환된 computed `value`를 읽으세요.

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

| 반환 멤버                                                                                                          | 규약                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `controller`                                                                                                       | 내부의 [DateTimeController](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md). |
| `state`                                                                                                            | `value`, `draft`, `month`를 가진 현재 스냅샷의 shallow ref.                                                            |
| `value`, `formatted`, `grid`                                                                                       | 확정 시점, 포맷된 문자열, 달력 그리드에 대한 computed. 스크립트에서는 `.value`로 접근합니다.                           |
| `setValue(value)`                                                                                                  | `Date` 또는 `null`을 받는 조용한(silent) 호스트 쓰기.                                                                  |
| `selectDate(day)`, `setHour(hour, meridiem?)`, `setMinute(minute)`, `setSecond(second)`, `toggleMeridiem(target?)` | 편집이 수락되었는지 반환하는 벽시계 편집 메서드.                                                                       |
| `setMonth(date)`, `stepMonth(delta)`                                                                               | 달력 보기 탐색.                                                                                                        |
| `clear()`, `confirm()`, `reset()`                                                                                  | 컨트롤러의 `autoConfirm` 설정에 따라 초안을 지우거나, 확정하거나, 버립니다.                                            |
| `dispose()`                                                                                                        | 컴포저블의 컨트롤러 리스너 구독을 해제합니다. Vue setup 스코프가 해제될 때 자동으로 호출됩니다.                        |

## SSR

컴포넌트와 컴포저블은 서버 렌더링 중에도 실행할 수 있습니다. 컴포저블은 컴포넌트 setup에서 생성하세요. 서버와 클라이언트의 초기 렌더링에는 동일한 초기 값, 로케일, 명시적 시간대를 사용하세요. 값이 비어 있는 헤드리스 달력은 코어의 `now` 옵션으로 표시 월을 일관되게 초기화할 수 있습니다.
