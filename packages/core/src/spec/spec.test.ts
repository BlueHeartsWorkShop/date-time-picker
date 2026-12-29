import { describe, expect, expectTypeOf, it, vi } from "vitest";
import {
  type DateTimePickerDesignProps,
  type DateTimePickerMode,
  parseDateTimePickerYaml as parseFromPicker,
  resolveDateTimePickerSpec as resolveFromPicker
} from "../../../../src/index.js";
import schema from "../../schema/date-time-picker-spec.schema.json";
import {
  type DateTimeDesignSpec,
  type DateTimePickerSpec,
  DateTimePickerSpecError,
  parseDateTimePickerYaml,
  resolveDateTimePickerSpec,
  validateDateTimePickerSpec
} from "../index.js";
import { designOptions, pickerModes } from "./types.js";

const spec = {
  version: 1,
  mode: "dialog",
  design: {
    variant: "soft",
    size: "md",
    radius: "xl",
    density: "compact",
    theme: "ocean",
    headerVariant: "subtle",
    dayShape: "circle",
    motion: "spring",
    orientation: "vertical"
  },
  labels: { confirm: "Apply" },
  presets: [{ id: "tomorrow", label: "Tomorrow", offsetDays: 1, time: "09:30" }]
} satisfies DateTimePickerSpec;

describe("declarative picker specs", () => {
  it("round-trips serializable specs and exposes the same API from the React package", () => {
    expect(validateDateTimePickerSpec(JSON.parse(JSON.stringify(spec)))).toEqual(spec);
    expect(validateDateTimePickerSpec({})).toEqual({});
    expect(resolveFromPicker).toBe(resolveDateTimePickerSpec);
    expectTypeOf<DateTimeDesignSpec>().toEqualTypeOf<DateTimePickerDesignProps>();
    expectTypeOf<ReturnType<typeof resolveDateTimePickerSpec>["mode"]>().toEqualTypeOf<
      DateTimePickerMode | undefined
    >();
  });

  it("keeps the schema's picker modes and design options in sync with validation", () => {
    expect(schema.properties.mode.enum).toEqual(pickerModes);
    expect(schema.$defs.design.properties).toEqual(
      Object.fromEntries(
        Object.entries(designOptions).map(([option, values]) => [option, { enum: values }])
      )
    );
  });

  it("applies local days, local time and elapsed minutes in order without mutating dates", () => {
    const reference = new Date(2026, 11, 31, 18, 45, 58, 123);
    const resolved = resolveDateTimePickerSpec(
      {
        ...spec,
        presets: [
          ...spec.presets,
          {
            id: "previous",
            label: "Previous",
            offsetDays: -1.5,
            time: "23:50:25",
            offsetMinutes: 15
          },
          { id: "earlier", label: "Earlier", offsetMinutes: -15 },
          { id: "now", label: "Now" }
        ]
      },
      reference
    );

    expect(resolved).toMatchObject({ mode: "dialog", design: spec.design, labels: spec.labels });
    expect(resolved.presets.map(({ getValue }) => getValue())).toEqual([
      new Date(2027, 0, 1, 9, 30),
      new Date(2026, 11, 31, 0, 5, 25),
      new Date(2026, 11, 31, 18, 30, 58, 123),
      new Date(2026, 11, 31, 18, 45, 58, 123)
    ]);
    const [tomorrow] = resolved.presets;
    expect(tomorrow).toMatchObject({ id: "tomorrow", label: "Tomorrow" });
    tomorrow?.getValue().setFullYear(2000);
    expect(tomorrow?.getValue()).toEqual(new Date(2027, 0, 1, 9, 30));
    expect(reference).toEqual(new Date(2026, 11, 31, 18, 45, 58, 123));
  });

  it("captures the current time when no reference date is supplied", () => {
    vi.useFakeTimers();
    try {
      const now = new Date(2026, 11, 31, 18, 45);
      vi.setSystemTime(now);
      const resolved = resolveDateTimePickerSpec({ presets: [{ id: "now", label: "Now" }] });
      vi.setSystemTime(new Date(2027, 0, 1));
      expect(resolved.presets[0]?.getValue()).toEqual(now);
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(["9:00", "24:00", "12:60", "12:00:60", "12:00:0", "12:00Z", "12:00\n"])(
    "rejects an invalid time %j",
    (time) => {
      expect(() =>
        resolveDateTimePickerSpec({ presets: [{ id: "now", label: "Now", time }] })
      ).toThrow(DateTimePickerSpecError);
    }
  );

  it("reports duplicate IDs and blank IDs or labels with their paths", () => {
    expect(() =>
      validateDateTimePickerSpec({
        presets: [
          { id: "same", label: "First" },
          { id: "same", label: "Second" },
          { id: " ", label: "" }
        ]
      })
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ path: "$.presets[1].id", code: "duplicate_id" }),
          expect.objectContaining({ path: "$.presets[2].id", code: "invalid_id" }),
          expect.objectContaining({ path: "$.presets[2].label", code: "invalid_label" })
        ]
      })
    );
  });

  it.each([Infinity, -Infinity, NaN, "15"])("rejects invalid offsets %j", (offset) => {
    expect(() =>
      validateDateTimePickerSpec({
        presets: [{ id: "now", label: "Now", offsetDays: offset, offsetMinutes: offset }]
      })
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ path: "$.presets[0].offsetMinutes", code: "invalid_offset" }),
          expect.objectContaining({ path: "$.presets[0].offsetDays", code: "invalid_offset" })
        ]
      })
    );
  });

  it.each([
    '{"__proto__":{"polluted":true}}',
    '{"design":{"constructor":{}}}',
    '{"labels":{"prototype":"Polluted"}}',
    '{"presets":[{"id":"now","label":"Now","__proto__":{}}]}'
  ])("rejects prototype pollution keys in %s", (json) => {
    expect(() => validateDateTimePickerSpec(JSON.parse(json))).toThrow(
      expect.objectContaining({ issues: [expect.objectContaining({ code: "unsafe_key" })] })
    );
  });

  it.each([
    { version: 2 },
    { mode: "inline" },
    { design: { theme: "unknown" } },
    { design: { appearance: "soft" } },
    { labels: { confirm: false } },
    { presets: [{ id: "now", label: "Now", extra: true }] },
    { locale: "ko" },
    Object.create({ mode: "dialog" })
  ])("rejects invalid spec values and unknown keys %j", (input) => {
    expect(() => validateDateTimePickerSpec(input)).toThrow(DateTimePickerSpecError);
  });
});

describe("built-in zero-dependency YAML parser", () => {
  const pickerYaml = `# yaml-language-server: $schema=./node_modules/@blueheartsworkshop/date-time-core/schema/date-time-picker-spec.schema.json
---
version: 1
mode: dialog # inline comment
design:
  variant: "soft"
  size: 'md'
  radius: xl
  density: compact
  theme: ocean
  headerVariant: subtle
  dayShape: circle
  motion: spring
  orientation: vertical
labels:
  confirm: "Apply\\nNow"
  cancel: 'Don''t save'
presets:
  - id: tomorrow
    label: Tomorrow
    offsetDays: 1
    time: "09:30"
  - id: plus-30m
    label: In 30m
    offsetMinutes: 30
...
`;

  it("parses YAML strings and re-exports parseDateTimePickerYaml from root", () => {
    expect(parseFromPicker).toBe(parseDateTimePickerYaml);
    const parsed = parseDateTimePickerYaml(pickerYaml);
    expect(parsed).toMatchObject({
      version: 1,
      mode: "dialog",
      design: spec.design,
      labels: { confirm: "Apply\nNow", cancel: "Don't save" },
      presets: [
        { id: "tomorrow", label: "Tomorrow", offsetDays: 1, time: "09:30" },
        { id: "plus-30m", label: "In 30m", offsetMinutes: 30 }
      ]
    });
  });

  it("supports raw YAML strings directly in validateDateTimePickerSpec and resolveDateTimePickerSpec", () => {
    const reference = new Date(2026, 11, 31, 18, 45);
    expect(validateDateTimePickerSpec(pickerYaml).mode).toBe("dialog");

    const resolved = resolveDateTimePickerSpec(pickerYaml, reference);
    expect(resolved.mode).toBe("dialog");
    expect(resolved.design).toEqual(spec.design);
    expect(resolved.presets.map(({ getValue }) => getValue())).toEqual([
      new Date(2027, 0, 1, 9, 30),
      new Date(2026, 11, 31, 19, 15)
    ]);
  });

  it("supports inline flow objects and arrays as well as CRLF line endings", () => {
    const crlf =
      'version: 1\r\nmode: popover\r\ndesign: { theme: "emerald", density: compact }\r\npresets: [{ id: "now", label: "Now" }]\r\n';
    const resolved = resolveDateTimePickerSpec(crlf);
    expect(resolved.mode).toBe("popover");
    expect(resolved.design).toEqual({ theme: "emerald", density: "compact" });
    expect(resolved.presets).toHaveLength(1);
  });

  it.each([
    ["__proto__", "__proto__:\n  polluted: true"],
    ["constructor", "design:\n  constructor: bad"],
    ["prototype", "labels:\n  prototype: bad"],
    ["inline __proto__", 'design: { "__proto__": { polluted: true } }']
  ])("rejects prototype pollution key (%s) in YAML", (_label, yaml) => {
    expect(() => parseDateTimePickerYaml(yaml)).toThrow(
      expect.objectContaining({
        issues: [expect.objectContaining({ code: "unsafe_key" })]
      })
    );
  });

  it.each([
    ["empty document", "   \n# comment only\n"],
    ["tab indentation", "design:\n\ttheme: ocean"],
    ["duplicate key", "mode: popover\nmode: dialog"],
    ["unterminated quote", 'mode: "popover'],
    ["unterminated inline object", "design: { theme: ocean"],
    ["unexpected indentation", "mode: popover\n  theme: ocean"],
    ["missing colon", "mode popover"]
  ])("rejects invalid YAML syntax (%s)", (_label, yaml) => {
    expect(() => parseDateTimePickerYaml(yaml)).toThrow(DateTimePickerSpecError);
  });

  it("rejects non-string input in parseDateTimePickerYaml", () => {
    expect(() => parseDateTimePickerYaml({} as unknown as string)).toThrow(
      expect.objectContaining({
        issues: [expect.objectContaining({ code: "invalid_type" })]
      })
    );
  });
});
