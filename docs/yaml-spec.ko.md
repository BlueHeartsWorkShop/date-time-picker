[English](./yaml-spec.md)

# 선언형 YAML / JSON 스펙

**1. 컴포넌트 옆에 `src/picker.yaml` 저장 → 2. `<DateTimePicker spec={pickerYaml} />` (추가 의존성 0개)**

`@blueheartsworkshop/date-time-core/spec`(`@blueheartsworkshop/date-time-picker`에서도 재노출)을 사용하면 오버레이 모드, 디자인 토큰, 번역 라벨 오버라이드, 상대 날짜 프리셋을 YAML 파일 하나로 선언할 수 있습니다. 무의존성 YAML 파서가 내장되어 있으므로 원본 YAML 문자열을 `spec`, `parseDateTimePickerYaml`, `validateDateTimePickerSpec`, `resolveDateTimePickerSpec`에 바로 전달하세요.

```tsx
import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import pickerYaml from "./picker.yaml?raw";

export function AppointmentPicker() {
  return <DateTimePicker spec={pickerYaml} />;
}
```

## 내보내기 (Exports)

두 패키지 중 어느 곳에서든 임포트할 수 있습니다:

```ts
// Core (무의존성, Node / Vue / Svelte / WC / React 공용)
import {
  type DateTimeDesignSpec,
  type DateTimePickerSpec,
  DateTimePickerSpecError,
  type DateTimePresetSpec,
  parseDateTimePickerYaml,
  type ResolvedDateTimePreset,
  resolveDateTimePickerSpec,
  type SpecValidationIssue,
  validateDateTimePickerSpec
} from "@blueheartsworkshop/date-time-core/spec";

// React 패키지 (동일한 spec 헬퍼 재노출)
import {
  DateTimePicker,
  DateTimePickerSpecError,
  parseDateTimePickerYaml,
  resolveDateTimePickerSpec,
  validateDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";
```

| 내보내기                     | 시그니처                                                                     | 설명                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `parseDateTimePickerYaml`    | `(yaml: string) => DateTimePickerSpec`                                       | 내장 무의존성 파서로 YAML 문자열을 파싱·검증하며, 실패 시 `DateTimePickerSpecError`를 던집니다.                          |
| `validateDateTimePickerSpec` | `(input: unknown) => DateTimePickerSpec`                                     | 원본 YAML 문자열 또는 일반 객체를 검증해 정규화된 복사본을 반환하며, 실패 시 `DateTimePickerSpecError`를 던집니다.       |
| `resolveDateTimePickerSpec`  | `(input: unknown, referenceDate?: Date) => { ...spec, mode?, presets }`      | 문자열이면 파싱 후 검증하고 상대 `presets`를 `{ id, label, getValue: () => Date }[]`로 컴파일합니다.                     |
| `DateTimePickerSpecError`    | `class extends Error { readonly issues: readonly SpecValidationIssue[] }`    | 파싱·검증 실패 시 모든 문제를 `issues`에 담아 던지는 오류 클래스입니다.                                                  |
| `DateTimePickerSpec`         | `interface`                                                                  | 최상위 직렬화 가능 스펙 타입.                                                                                            |
| `DateTimeDesignSpec`         | `type`                                                                       | 디자인 옵션 타입(`variant`, `size`, `radius`, `density`, `theme`, `headerVariant`, `dayShape`, `motion`, `orientation`). |
| `DateTimePresetSpec`         | `interface`                                                                  | 원본 상대 프리셋 항목(`id`, `label`, `offsetDays?`, `offsetMinutes?`, `time?`).                                          |
| `ResolvedDateTimePreset`     | `{ id: string; label: string; getValue: () => Date }`                        | 호출할 때마다 독립적인 `Date` 인스턴스를 반환하는 컴파일된 프리셋.                                                       |
| `SpecValidationIssue`        | `{ readonly path: string; readonly code: string; readonly message: string }` | 개별 검증 오류 항목.                                                                                                     |

## YAML 예시

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
version: 1
mode: popover
design:
  variant: soft
  size: md
  radius: lg
  density: compact
  theme: ocean
  headerVariant: subtle
  dayShape: rounded
  motion: spring
  orientation: horizontal
labels:
  confirm: 적용
  cancel: 닫기
presets:
  - id: tomorrow-morning
    label: 내일 아침
    offsetDays: 1
    time: "09:00"
  - id: plus-30m
    label: 30분 뒤
    offsetMinutes: 30
```

YAML에서 `time` 값(`"09:00"` 등)은 파서가 60진수 숫자로 해석하지 않고 문자열로 유지하도록 따옴표로 감싸세요.

## 로드, 검증, 해석

### 1-prop 사용법 (권장)

원본 YAML 문자열(또는 스펙 객체)을 `spec` prop에 바로 전달하세요. 명시적으로 지정한 prop이 `spec` 값을 덮어씁니다:

```tsx
import { DateTimePicker } from "@blueheartsworkshop/date-time-picker";
import pickerYaml from "./picker.yaml?raw";

export function ConfiguredPicker() {
  return <DateTimePicker spec={pickerYaml} theme="rose" />;
}
```

### 수동 해석 및 오류 처리

```tsx
import {
  DateTimePicker,
  DateTimePickerSpecError,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-picker";

export function ConfiguredPicker({ yamlText }: { yamlText: string }) {
  try {
    const { mode, design, labels, presets } = resolveDateTimePickerSpec(yamlText);

    return (
      <DateTimePicker
        mode={mode}
        {...design}
        labels={labels}
        presets={presets.map(({ label, getValue }) => ({ label, value: getValue }))}
      />
    );
  } catch (error) {
    if (error instanceof DateTimePickerSpecError) {
      for (const issue of error.issues) {
        console.error(`${issue.path} [${issue.code}]: ${issue.message}`);
      }
    }
    throw error;
  }
}
```

### 상대 프리셋 계산 순서

`resolveDateTimePickerSpec(input, referenceDate)`는 해석 시점에 `referenceDate ?? new Date()`를 한 번 캡처한 뒤, 각 프리셋에 다음 순서로 적용합니다:

1. `offsetDays`: 로컬 달력 기준 일수 오프셋(`Math.trunc(offsetDays ?? 0)`, 소수부 버림)을 `date.setDate(...)`로 적용합니다.
2. `time`: 선택적 24시간 로컬 시각(`HH:mm` 또는 `HH:mm:ss`)을 `date.setHours(hours, minutes, seconds, 0)`으로 설정합니다.
3. `offsetMinutes`: 경과 분(`(offsetMinutes ?? 0) * 60_000`)을 타임스탬프에 더합니다.

`preset.getValue()`를 호출할 때마다 새 `new Date(timestamp)` 복사본을 반환하므로 외부 변형에 안전합니다.

## 스키마 레퍼런스

JSON Schema(Draft 2020-12)는 `@blueheartsworkshop/date-time-core` 패키지의 다음 경로에 포함됩니다:

```
packages/core/schema/date-time-picker-spec.schema.json
```

모든 최상위 필드는 선택 사항(`required` 없음)이며 `additionalProperties`는 `false`입니다.

| 키        | 타입 / 허용 값                    | 설명                                                            |
| --------- | --------------------------------- | --------------------------------------------------------------- |
| `version` | `1`                               | 선택적 스펙 버전 리터럴.                                        |
| `mode`    | `"popover" \| "dialog" \| "auto"` | 오버레이 표시 모드.                                             |
| `design`  | `DateTimeDesignSpec`              | 시각 및 레이아웃 디자인 옵션.                                   |
| `labels`  | `Record<string, string>`          | 라벨 오버라이드(`__proto__`, `constructor`, `prototype` 거부).  |
| `presets` | `DateTimePresetSpec[]`            | 고유하고 비어 있지 않은 `id`를 가진 상대 날짜·시간 프리셋 목록. |

### `design` 옵션

| 키              | 허용 값                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `variant`       | `"default" \| "minimal" \| "soft" \| "outline" \| "glass"`                                                          |
| `size`          | `"sm" \| "md" \| "lg"`                                                                                              |
| `radius`        | `"none" \| "sm" \| "md" \| "lg" \| "xl"`                                                                            |
| `density`       | `"default" \| "compact"`                                                                                            |
| `theme`         | `"neutral" \| "ocean" \| "emerald" \| "amber" \| "rose" \| "violet" \| "teal" \| "slate" \| "sunset" \| "midnight"` |
| `headerVariant` | `"solid" \| "subtle" \| "none"`                                                                                     |
| `dayShape`      | `"rounded" \| "circle" \| "square"`                                                                                 |
| `motion`        | `"default" \| "spring" \| "subtle" \| "none"`                                                                       |
| `orientation`   | `"horizontal" \| "vertical"`                                                                                        |

### `preset` 필드

| 키              | 필수   | 타입 / 제약                                                                            |
| --------------- | ------ | -------------------------------------------------------------------------------------- |
| `id`            | 예     | `\S`를 만족하는 빈 문자열이 아닌 값(`presets` 내에서 고유해야 함)                      |
| `label`         | 예     | `\S`를 만족하는 빈 문자열이 아닌 값                                                    |
| `offsetDays`    | 아니오 | 유한 숫자(로컬 달력 일수; 소수부 버림)                                                 |
| `time`          | 아니오 | `^(?:[01]\d\|2[0-3]):[0-5]\d(?::[0-5]\d)?$` 형식의 24시간 문자열(`HH:mm` / `HH:mm:ss`) |
| `offsetMinutes` | 아니오 | 유한 숫자(일 오프셋 및 로컬 시간 적용 후 더해지는 경과 분)                             |

## 런타임 검증 항목

`validateDateTimePickerSpec`은 모든 오류를 `DateTimePickerSpecError.issues`에 모아 다음 항목을 거부합니다:

- 일반 객체가 아닌 값 및 희소 프리셋 배열 (`invalid_type`, `invalid_array`)
- 프로토타입 오염 키 (`__proto__`, `constructor`, `prototype`) (`unsafe_key`)
- 최상위, `design`, `presets` 내부의 알 수 없는 키 (`unknown_key`)
- 데이터 속성이 아닌 접근자 속성 (`invalid_property`)
- 유효하지 않은 `version`, `mode`, `design.*` 열거형 값 (`invalid_version`, `invalid_option`)
- 누락/공백/중복 프리셋 `id` (`invalid_id`, `duplicate_id`) 및 누락/공백 `label` (`invalid_label`)
- 유한하지 않은 `offsetDays` / `offsetMinutes` (`invalid_offset`)
- 형식이 잘못된 `time` 문자열 (`invalid_time`)

## IDE 자동완성

VS Code YAML 확장 등 `yaml-language-server` 클라이언트에서 패키지 내 스키마를 참조하세요:

```yaml
# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
```
