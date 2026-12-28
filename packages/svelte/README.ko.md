[English](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/svelte/README.md) | **한국어**

# @blueheartsworkshop/date-time-picker-svelte

Svelte 4와 5를 위한 헤드리스 스토어와 DOM 액션입니다. 네이티브 input 또는 직접 만든 컨트롤과 함께 사용하세요.

```sh
pnpm add @blueheartsworkshop/date-time-picker-svelte
```

## 스토어와 공유 액션

이 예제는 Svelte 4와 Svelte 5 레거시 컴포넌트에서 지원되는 레거시 이벤트 문법을 사용합니다.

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

### 스토어 규약

`createDateTimePickerStore(options?)`는 [코어 컨트롤러 옵션](https://github.com/BlueHeartsWorkShop/date-time-picker/blob/main/packages/core/README.md)을 받습니다. 스토어는 각 구독자를 현재 스냅샷으로 즉시 호출하고, 이후 변경이 발행될 때마다 다시 호출합니다. Svelte의 `$picker` 문법은 구독과 정리를 자동으로 처리합니다. `$picker.value`, `$picker.draft`, `$picker.month`는 읽기만 하고, 쓰기는 메서드를 통해 수행하세요.

| API                                                                                                                | 효과                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `subscribe(run)`                                                                                                   | 상태를 전달하고 구독 해제 함수를 반환합니다.                                                                       |
| `controller`                                                                                                       | `getCalendarGrid()`, `formatValue()` 같은 조회를 위해 내부 컨트롤러에 접근합니다.                                  |
| `setOptions(partial)`, `setValue(value)`                                                                           | 옵션을 병합하거나 확정 값과 초안을 교체합니다.                                                                     |
| `selectDate(day)`, `setHour(hour, meridiem?)`, `setMinute(minute)`, `setSecond(second)`, `toggleMeridiem(target?)` | 벽시계 필드를 편집하고 후보 값이 수락되었는지 반환합니다.                                                          |
| `setMonth(date)`, `stepMonth(delta)`                                                                               | 표시 중인 달력 월을 변경합니다.                                                                                    |
| `clear()`, `confirm()`, `reset()`                                                                                  | 초안을 지우거나, 확정하거나, 버립니다. 이 스토어 컨트롤로 명시적으로 확정하려면 `autoConfirm: false`를 사용하세요. |

### 액션 규약

`use:dateTimePicker`는 선택적 컨트롤러 옵션과 `store` 매개변수를 받습니다. 스토어가 없으면 비공개 스토어를 만듭니다. 공유 스토어를 쓰는 경우 전달한 옵션이 해당 스토어를 설정하며, 연결된 모든 액션이 확정 값을 반영합니다.

| 대상                           | 표현과 상호작용                                                                                                                        |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `input[type="datetime-local"]` | 설정된 시간대의 로컬 날짜-시간 문자열을 표시합니다. second granularity를 사용할 때는 필요에 따라 input의 네이티브 `step`을 설정하세요. |
| `input[type="date"]`           | 날짜를 표시합니다. 편집하면 기존 벽시계 시간을 유지하며, 스토어가 비어 있으면 자정을 기본값으로 사용합니다.                            |
| `input[type="text"]`           | `YYYY-MM-DD HH:mm`을 표시하며, second granularity에서는 초도 포함합니다.                                                               |
| 기타 요소                      | 확정된 ISO 시점을 `data-value`에 기록하고, 값이 지워지면 빈 문자열로 둡니다. 화면에 보이는 출력은 직접 렌더링하세요.                   |

input 편집은 네이티브 `change` 시점에 적용됩니다. 활성화된 input을 비우면 값이 지워집니다. 유효하지 않거나 비활성화된 후보 값은 이전 표시로 복원됩니다. 공유 스토어가 컨트롤러 편집에 초안 모드를 사용하더라도, 액션은 input 편집을 값에 직접 확정합니다.

연결된 각 노드는 확정 시점의 변경을 감지하면 버블링되는 자체 `dtp-change` 이벤트를 발생시킵니다. detail에는 `value: Date | null`과 `iso: string | null`이 들어 있습니다. 액션 자신의 `value` 매개변수 갱신은 해당 액션에는 조용히(silent) 적용되지만, 공유 소비자는 변경을 관찰할 수 있습니다. 선택적 액션 수준 `onChange`는 이벤트와 동일한 확정 값을 받습니다. 액션은 `update(params?)`와 `destroy()`를 통해 구독과 이벤트 리스너를 관리합니다.

## SSR

패키지와 스토어는 서버에서 사용할 수 있습니다. 액션은 브라우저에서 마운트된 노드에서 실행되며, input 값 또는 `data-value`를 설정합니다. 초기 출력을 일관되게 하려면 명시적인 시점과 시간대로 스토어 상태를 초기화하고, 컴포넌트 인스턴스마다 스토어를 생성하세요.
