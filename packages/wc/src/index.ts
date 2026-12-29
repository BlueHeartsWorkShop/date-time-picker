import {
  DateTimeController,
  type DateTimeControllerOptions,
  type DateTimePickerSpec,
  generateHourOptions,
  generateMinuteOptions,
  getDisplayHour,
  getMeridiem,
  type HourCycle,
  type Meridiem,
  normalizeCalendarSystem,
  padTwoDigits,
  resolveDateTimePickerSpec
} from "@blueheartsworkshop/date-time-core";

export interface DtpChangeDetail {
  value: Date | null;
  iso: string | null;
}

export const DATE_TIME_PICKER_TAG = "dtp-date-time-picker";
export const TIME_PICKER_TAG = "dtp-time-picker";

// Importing this module on a server must not touch DOM globals.
const BaseElement = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

const parseValue = (value: string | null): Date | null => (value ? new Date(value) : null);

/** Keeps an off-step current value selectable. */
function withCurrent(values: number[], current: number): number[] {
  return values.includes(current) ? values : [...values, current].sort((a, b) => a - b);
}

export class DtpTimePickerElement extends BaseElement {
  static get observedAttributes(): string[] {
    return ["value", "locale", "calendar", "hour-cycle", "time-zone", "disabled", "spec"];
  }

  /** Use `controller.setOptions()` for constraints such as `minDate` or `disabledTime`. */
  readonly controller = new DateTimeController({
    onChange: (value) => {
      this.dispatchEvent(
        new CustomEvent<DtpChangeDetail>("dtp-change", {
          bubbles: true,
          composed: true,
          detail: { value, iso: value ? value.toISOString() : null }
        })
      );
    }
  });
  private unsubscribe: (() => void) | undefined;
  private rawSpec: string | DateTimePickerSpec | undefined;
  private resolvedSpec: ReturnType<typeof resolveDateTimePickerSpec> | undefined;
  protected readonly withCalendar: boolean = false;

  get spec(): string | DateTimePickerSpec | undefined {
    return this.rawSpec;
  }

  set spec(value: string | DateTimePickerSpec | undefined) {
    this.rawSpec = value;
    this.resolvedSpec = value !== undefined ? resolveDateTimePickerSpec(value) : undefined;
    if (this.isConnected) this.render();
  }

  get value(): Date | null {
    const { value } = this.controller.getState();
    return value ? new Date(value.getTime()) : null;
  }

  set value(value: Date | string | null) {
    this.controller.setValue(typeof value === "string" ? parseValue(value) : value);
  }

  connectedCallback(): void {
    // Properties assigned before the element was upgraded shadow the accessors.
    if (Object.hasOwn(this, "value")) {
      const pending = (this as { value: Date | string | null }).value;
      delete (this as { value?: unknown }).value;
      this.value = pending;
    }
    if (Object.hasOwn(this, "spec")) {
      const pending = (this as { spec: string | DateTimePickerSpec | undefined }).spec;
      delete (this as { spec?: unknown }).spec;
      this.spec = pending;
    }
    this.unsubscribe ??= this.controller.subscribe(() => this.render());
    this.render();
  }

  disconnectedCallback(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  attributeChangedCallback(name: string, _previous: string | null, next: string | null): void {
    if (name === "value") {
      this.controller.setValue(parseValue(next));
      return;
    }
    if (name === "spec") {
      this.spec = next ?? undefined;
      return;
    }
    const options: Partial<DateTimeControllerOptions> = {};
    if (name === "locale") options.locale = next ?? undefined;
    else if (name === "calendar")
      options.calendar = next === null ? undefined : normalizeCalendarSystem(next);
    else if (name === "hour-cycle") options.hourCycle = (next === "24" ? 24 : 12) as HourCycle;
    else if (name === "time-zone") options.timeZone = next ?? undefined;
    else options.disabled = next !== null;
    this.controller.setOptions(options);
  }

  private render(): void {
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const focused = this.contains(active) ? active?.getAttribute("data-dtp-key") : null;

    const root = this.el("div", { "data-dtp-root": "", role: "group" });
    root.setAttribute(
      "aria-label",
      this.resolvedSpec?.labels?.dialogTitle ?? (this.withCalendar ? "Date and time" : "Time")
    );
    if (this.resolvedSpec?.mode) root.setAttribute("data-dtp-mode", this.resolvedSpec.mode);
    if (this.resolvedSpec?.design) {
      for (const [key, value] of Object.entries(this.resolvedSpec.design)) {
        if (value !== undefined) {
          const kebab = key.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
          root.setAttribute(`data-dtp-${kebab}`, value);
        }
      }
    }
    if (this.withCalendar) root.append(...this.renderCalendar());
    root.append(this.renderTime());
    if (this.resolvedSpec && this.resolvedSpec.presets.length > 0) {
      const presetBar = this.el("div", { "data-dtp-part": "presets" });
      for (const preset of this.resolvedSpec.presets) {
        const btn = this.button(`preset-${preset.id}`, preset.label, preset.label, () =>
          this.controller.setValue(preset.getValue())
        );
        btn.setAttribute("data-preset-id", preset.id);
        presetBar.append(btn);
      }
      root.append(presetBar);
    }
    this.replaceChildren(root);

    if (focused) {
      Array.from(this.querySelectorAll<HTMLElement>("[data-dtp-key]"))
        .find((el) => el.getAttribute("data-dtp-key") === focused)
        ?.focus();
    }
  }

  private el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attributes: Record<string, string> = {},
    text?: string
  ): HTMLElementTagNameMap[K] {
    const element = this.ownerDocument.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    if (text !== undefined) element.textContent = text;
    return element;
  }

  private button(key: string, text: string, label: string, onClick: () => void) {
    const button = this.el(
      "button",
      { type: "button", "data-dtp-key": key, "aria-label": label },
      text
    );
    button.disabled = this.controller.getOptions().disabled === true;
    button.addEventListener("click", onClick);
    return button;
  }

  private renderCalendar(): HTMLElement[] {
    const grid = this.controller.getCalendarGrid();

    const header = this.el("div", { "data-dtp-part": "header" });
    header.append(
      this.button("previous", "‹", "Previous month", () => this.controller.stepMonth(-1)),
      this.el("span", { "data-dtp-part": "caption", "aria-live": "polite" }, grid.caption),
      this.button("next", "›", "Next month", () => this.controller.stepMonth(1))
    );

    const table = this.el("table", { "data-dtp-part": "grid" });
    table.setAttribute("aria-label", grid.caption);
    const headRow = this.el("tr");
    headRow.append(...grid.weekdays.map((name) => this.el("th", { scope: "col" }, name)));
    const head = this.el("thead");
    head.append(headRow);
    const body = this.el("tbody");
    for (const week of grid.weeks) {
      const row = this.el("tr");
      for (const day of week) {
        const cell = this.el("td");
        if (day.inMonth) {
          const button = this.button(`day-${day.date.getTime()}`, day.label, day.ariaLabel, () =>
            this.controller.selectDate(day.date)
          );
          button.disabled = day.disabled;
          button.setAttribute("aria-pressed", String(day.selected));
          if (day.today) button.setAttribute("aria-current", "date");
          if (day.weekend) button.setAttribute("data-weekend", "");
          cell.append(button);
        }
        row.append(cell);
      }
      body.append(row);
    }
    table.append(head, body);
    return [header, table];
  }

  private select(
    key: string,
    label: string,
    options: [string, string][],
    selected: string | null,
    onChange: (value: string) => void
  ): HTMLSelectElement {
    const select = this.el("select", { "data-dtp-key": key, "aria-label": label });
    if (selected === null) select.append(this.el("option", { value: "" }, "--"));
    for (const [value, text] of options) select.append(this.el("option", { value }, text));
    select.value = selected ?? "";
    select.disabled = this.controller.getOptions().disabled === true;
    select.addEventListener("change", () => {
      if (select.value === "") return;
      onChange(select.value);
      // A rejected (disabled) time leaves the state untouched, so restore the control.
      if (select.isConnected) this.render();
    });
    return select;
  }

  private renderTime(): HTMLElement {
    const { hourCycle = 12, minuteStep, secondStep, granularity } = this.controller.getOptions();
    const empty = this.controller.getState().draft === null;
    const wall = this.controller.getWallTime();
    const numbers = (values: number[]): [string, string][] =>
      values.map((value) => [String(value), padTwoDigits(value)]);
    const clock = (
      key: string,
      label: string,
      values: number[],
      current: number,
      onPick: (value: number) => void
    ) =>
      this.select(key, label, numbers(values), empty ? null : String(current), (value) =>
        onPick(Number(value))
      );

    const row = this.el("div", { "data-dtp-part": "time", dir: "ltr" });
    // The date-only granularity has no clock to edit.
    row.hidden = granularity === "day" && this.withCalendar;
    row.append(
      clock(
        "hour",
        "Hour",
        generateHourOptions(hourCycle),
        getDisplayHour(wall, hourCycle),
        (value) => this.controller.setHour(value)
      ),
      clock(
        "minute",
        "Minute",
        withCurrent(generateMinuteOptions(minuteStep), wall.getMinutes()),
        wall.getMinutes(),
        (value) => this.controller.setMinute(value)
      )
    );
    if (granularity === "second") {
      row.append(
        clock(
          "second",
          "Second",
          withCurrent(generateMinuteOptions(secondStep), wall.getSeconds()),
          wall.getSeconds(),
          (value) => this.controller.setSecond(value)
        )
      );
    }
    if (hourCycle === 12) {
      row.append(
        this.select(
          "meridiem",
          "AM/PM",
          [
            ["AM", "AM"],
            ["PM", "PM"]
          ],
          empty ? null : getMeridiem(wall),
          (value) => this.controller.toggleMeridiem(value as Meridiem)
        )
      );
    }
    row.append(
      this.button("clear", "×", this.resolvedSpec?.labels?.clear ?? "Clear", () =>
        this.controller.clear()
      )
    );
    return row;
  }
}

export class DtpDateTimePickerElement extends DtpTimePickerElement {
  protected override readonly withCalendar = true;
}

/** Registers both elements. Safe to call repeatedly and on the server. */
export function defineDateTimePickerElements(
  registry: CustomElementRegistry | undefined = globalThis.customElements
): void {
  if (!registry) return;
  if (!registry.get(DATE_TIME_PICKER_TAG)) {
    registry.define(DATE_TIME_PICKER_TAG, DtpDateTimePickerElement);
  }
  if (!registry.get(TIME_PICKER_TAG)) {
    registry.define(TIME_PICKER_TAG, DtpTimePickerElement);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "dtp-date-time-picker": DtpDateTimePickerElement;
    "dtp-time-picker": DtpTimePickerElement;
  }
}
