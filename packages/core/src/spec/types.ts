export const designOptions = {
  variant: ["default", "minimal", "soft", "outline", "glass"],
  size: ["sm", "md", "lg"],
  radius: ["none", "sm", "md", "lg", "xl"],
  density: ["default", "compact"],
  theme: [
    "neutral",
    "ocean",
    "emerald",
    "amber",
    "rose",
    "violet",
    "teal",
    "slate",
    "sunset",
    "midnight"
  ],
  headerVariant: ["solid", "subtle", "none"],
  dayShape: ["rounded", "circle", "square"],
  motion: ["default", "spring", "subtle", "none"],
  orientation: ["horizontal", "vertical"]
} as const;

export const pickerModes = ["popover", "dialog", "auto"] as const;

export interface DateTimePresetSpec {
  id: string;
  label: string;
  offsetMinutes?: number;
  offsetDays?: number;
  time?: string;
}

export type DateTimeDesignSpec = {
  -readonly [Option in keyof typeof designOptions]?: (typeof designOptions)[Option][number];
};

export interface DateTimePickerSpec {
  version?: 1;
  mode?: string;
  design?: DateTimeDesignSpec;
  labels?: Record<string, string>;
  presets?: readonly DateTimePresetSpec[];
}

export interface ResolvedDateTimePreset {
  id: string;
  label: string;
  getValue: () => Date;
}

export interface SpecValidationIssue {
  readonly path: string;
  readonly code: string;
  readonly message: string;
}

export class DateTimePickerSpecError extends Error {
  constructor(readonly issues: readonly SpecValidationIssue[]) {
    super(issues.map(({ path, message }) => `${path}: ${message}`).join("\n"));
    this.name = "DateTimePickerSpecError";
  }
}
