import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import {
  DateTimeMultiplePicker,
  DateTimeRangePicker,
  TimePicker
} from "@/components/date-time-picker";
import { Button } from "@/components/ui/button";
import type { DateTimeRange } from "@/lib/date-time";
import { bi, useStoryDateFnsLocale, useStoryLocale } from "./i18n";

type Integration = "react-hook-form" | "tanstack-form" | "zod";

interface FormValues {
  time: Date | null;
  dates: Date[];
  range: DateTimeRange;
}

const emptyValues: FormValues = { time: null, dates: [], range: { from: null, to: null } };
type FormErrors = Partial<Record<keyof FormValues, string>>;

function FormsDemo({ integration }: { integration: Integration }) {
  const locale = useStoryDateFnsLocale();
  const korean = useStoryLocale() === "ko";
  const copy = (en: string, ko: string) => (korean ? ko : en);
  const id = React.useId();
  const [values, setValues] = React.useState(emptyValues);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [payload, setPayload] = React.useState("");
  const timeRef = React.useRef<HTMLButtonElement>(null);
  const showTime = integration !== "tanstack-form";
  const showDates = integration !== "react-hook-form";
  const showRange = integration === "zod";
  const timeError = copy("Choose a time.", "시간을 선택하세요.");
  const dateError = copy("Choose at least two dates.", "날짜를 두 개 이상 선택하세요.");
  const rangeError = copy("Choose an end after the start.", "시작 이후의 종료 일시를 선택하세요.");

  function field<K extends keyof FormValues>(name: K) {
    return {
      id: `${id}-${name}`,
      value: values[name],
      onChange: (value: FormValues[K]) => {
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
        setPayload("");
      },
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined
    };
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { time, dates, range } = values;
    const nextErrors: FormErrors = {};
    if (showTime && !time) nextErrors.time = timeError;
    if (showDates && dates.length < 2) nextErrors.dates = dateError;
    if (showRange && (!range.from || !range.to || range.to <= range.from))
      nextErrors.range = rangeError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPayload("");
      if (nextErrors.time && integration === "react-hook-form") timeRef.current?.focus();
      return;
    }
    setPayload(
      JSON.stringify(
        {
          ...(showTime && { time: time?.toISOString() }),
          ...(showDates && { dates: dates.map((date) => date.toISOString()) }),
          ...(showRange && {
            range: { from: range.from?.toISOString(), to: range.to?.toISOString() }
          })
        },
        null,
        2
      )
    );
  }

  function errorFor(name: keyof FormValues) {
    return (
      errors[name] && (
        <p id={`${id}-${name}-error`} role="alert" className="text-sm text-destructive">
          {errors[name]}
        </p>
      )
    );
  }

  return (
    <form onSubmit={submit} className="grid max-w-md gap-4">
      {showTime && (
        <div className="grid gap-1">
          <label htmlFor={`${id}-time`}>{copy("Start time", "시작 시간")}</label>
          <TimePicker
            {...field("time")}
            ref={timeRef}
            locale={locale}
            hourCycle={24}
            clearable
            onBlur={() => {
              if (integration === "react-hook-form" && !values.time) {
                setErrors((current) => ({ ...current, time: timeError }));
              }
            }}
          />
          {errorFor("time")}
        </div>
      )}
      {showDates && (
        <div className="grid gap-1">
          <label htmlFor={`${id}-dates`}>{copy("Available dates", "가능한 날짜")}</label>
          <DateTimeMultiplePicker {...field("dates")} locale={locale} maxSelected={5} clearable />
          {errorFor("dates")}
        </div>
      )}
      {showRange && (
        <div className="grid gap-1">
          <label htmlFor={`${id}-range`}>{copy("Date range", "날짜 범위")}</label>
          <DateTimeRangePicker {...field("range")} locale={locale} clearable />
          {errorFor("range")}
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit">{copy("Save", "저장")}</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setValues(emptyValues);
            setErrors({});
            setPayload("");
          }}
        >
          {copy("Reset", "초기화")}
        </Button>
      </div>
      {payload && (
        <pre role="status" className="overflow-auto rounded-md bg-muted p-3">
          {payload}
        </pre>
      )}
    </form>
  );
}

const meta = {
  title: "Forms integration/Demos",
  component: FormsDemo,
  parameters: {
    docs: {
      description: {
        component: bi(
          "Try the controlled field bindings and validation flows. The Forms integration guide provides the corresponding React Hook Form, TanStack Form, and Zod recipes.",
          "제어 필드 연결과 검증 흐름을 체험할 수 있습니다. 폼 연동 가이드에서 React Hook Form, TanStack Form, Zod용 코드를 확인하세요."
        )
      }
    }
  }
} satisfies Meta<typeof FormsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReactHookFormController: Story = { args: { integration: "react-hook-form" } };
export const TanStackFormField: Story = { args: { integration: "tanstack-form" } };
export const ZodScheduleValidation: Story = { args: { integration: "zod" } };
