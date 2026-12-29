import {
  type DateTimePickerSpec,
  DateTimePickerSpecError,
  designOptions,
  pickerModes,
  type SpecValidationIssue
} from "./types.js";

import { parseYamlDocument } from "./yaml.js";

type ReportIssue = (path: string, code: string, message: string) => void;

const unsafeKeys = new Set(["__proto__", "constructor", "prototype"]);
const specKeys = ["version", "mode", "design", "labels", "presets"];
const presetKeys = ["id", "label", "offsetMinutes", "offsetDays", "time"];
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;

function readProperties(
  input: object,
  path: string,
  report: ReportIssue,
  acceptsKey: (key: string) => boolean = () => true
): Record<string, unknown> {
  const values: Record<string, unknown> = Object.create(null);
  for (const key of Reflect.ownKeys(input)) {
    const propertyPath = `${path}[${JSON.stringify(String(key))}]`;
    if (typeof key === "string" && unsafeKeys.has(key)) {
      report(propertyPath, "unsafe_key", "This property name is reserved.");
      continue;
    }
    if (typeof key !== "string" || !acceptsKey(key)) {
      report(propertyPath, "unknown_key", "Unknown property.");
      continue;
    }
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value")) {
      report(propertyPath, "invalid_property", "Expected a data property.");
      continue;
    }
    values[key] = descriptor.value;
  }
  return values;
}

function readRecord(input: unknown, path: string, report: ReportIssue, keys?: readonly string[]) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    report(path, "invalid_type", "Expected an object.");
    return;
  }
  const prototype = Object.getPrototypeOf(input);
  if (prototype !== null && prototype !== Object.prototype) {
    report(path, "invalid_type", "Expected a plain object.");
    return;
  }
  return readProperties(input, path, report, keys && ((key) => keys.includes(key)));
}

function validateDesign(input: unknown, report: ReportIssue) {
  const design = readRecord(input, "$.design", report, Object.keys(designOptions));
  if (!design) return;
  for (const [key, value] of Object.entries(design)) {
    const options: readonly unknown[] = designOptions[key as keyof typeof designOptions];
    if (!options.includes(value)) {
      report(`$.design.${key}`, "invalid_option", `Expected one of: ${options.join(", ")}.`);
    }
  }
  return design;
}

function validateLabels(input: unknown, report: ReportIssue) {
  const labels = readRecord(input, "$.labels", report);
  if (!labels) return;
  for (const [key, value] of Object.entries(labels)) {
    if (typeof value !== "string") {
      report(`$.labels[${JSON.stringify(key)}]`, "invalid_type", "Expected a string.");
    }
  }
  return labels;
}

function validatePresets(input: unknown, report: ReportIssue) {
  if (!Array.isArray(input)) {
    report("$.presets", "invalid_type", "Expected an array.");
    return;
  }
  const length = input.length;
  const entries = readProperties(
    input,
    "$.presets",
    report,
    (key) => key === "length" || (/^(?:0|[1-9]\d*)$/.test(key) && Number(key) < length)
  );
  delete entries.length;
  if (Object.keys(entries).length !== length) {
    report("$.presets", "invalid_array", "Expected a list with no missing entries.");
  }

  const ids = new Set<string>();
  return Object.entries(entries).map(([index, entry]) => {
    const path = `$.presets[${index}]`;
    const preset = readRecord(entry, path, report, presetKeys);
    if (!preset) return undefined;

    const { id, label, time } = preset;
    if (typeof id !== "string" || id.trim() === "") {
      report(`${path}.id`, "invalid_id", "Expected a non-empty string.");
    } else if (ids.has(id)) {
      report(`${path}.id`, "duplicate_id", "Preset IDs must be unique.");
    } else {
      ids.add(id);
    }
    if (typeof label !== "string" || label.trim() === "") {
      report(`${path}.label`, "invalid_label", "Expected a non-empty string.");
    }
    for (const key of ["offsetMinutes", "offsetDays"]) {
      if (Object.hasOwn(preset, key) && !Number.isFinite(preset[key])) {
        report(`${path}.${key}`, "invalid_offset", "Expected a finite number.");
      }
    }
    if (Object.hasOwn(preset, "time") && (typeof time !== "string" || !timePattern.test(time))) {
      report(`${path}.time`, "invalid_time", "Expected a 24-hour time in HH:mm or HH:mm:ss.");
    }
    return preset;
  });
}

export function validateDateTimePickerSpec(input: unknown): DateTimePickerSpec {
  const candidate = typeof input === "string" ? parseYamlDocument(input) : input;
  const issues: SpecValidationIssue[] = [];
  const report: ReportIssue = (path, code, message) => {
    issues.push({ path, code, message });
  };
  const spec = readRecord(candidate, "$", report, specKeys);
  if (!spec) throw new DateTimePickerSpecError(issues);

  if (Object.hasOwn(spec, "version") && spec.version !== 1) {
    report("$.version", "invalid_version", "Expected spec version 1.");
  }
  if (Object.hasOwn(spec, "mode") && !pickerModes.some((mode) => mode === spec.mode)) {
    report("$.mode", "invalid_option", `Expected one of: ${pickerModes.join(", ")}.`);
  }
  if (Object.hasOwn(spec, "design")) spec.design = validateDesign(spec.design, report);
  if (Object.hasOwn(spec, "labels")) spec.labels = validateLabels(spec.labels, report);
  if (Object.hasOwn(spec, "presets")) spec.presets = validatePresets(spec.presets, report);

  if (issues.length > 0) throw new DateTimePickerSpecError(issues);
  return spec as DateTimePickerSpec;
}
