import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type CalendarNumerals,
  type CalendarSystem,
  createCalendarDateLibOverrides,
  createCalendarFormatters,
  getCalendarDateParts,
  getCalendarDaysInMonth,
  getCalendarMonthsInYear,
  getLocaleDateSegmentOrder,
  getLocaleDefaultCalendar,
  getLocaleDefaultNumerals,
  getLocaleDirection,
  getLocaleWeekendDays,
  normalizeLocalizedDigits,
  setCalendarDatePart,
  stepCalendarDatePart
} from "../../src/lib/calendar-systems";
import { WallDate } from "../../src/lib/date-construction";

afterEach(() => {
  vi.restoreAllMocks();
});

/** Replaces `Intl.Locale` to emulate runtimes with different locale info. */
function mockLocale(info: object) {
  return vi.spyOn(Intl, "Locale").mockImplementation(
    class MockLocale {
      constructor() {
        Object.assign(this, info);
      }
    } as unknown as typeof Intl.Locale
  );
}

function breakLocale() {
  vi.spyOn(Intl, "Locale").mockImplementation(
    class BrokenLocale {
      constructor() {
        throw new RangeError("unsupported");
      }
    } as unknown as typeof Intl.Locale
  );
}

const at = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day, 14, 30, 45, 123);

describe("locale subtags", () => {
  it.each(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi", "dv"])(
    "treats the %s language as right to left",
    (language) => {
      expect(getLocaleDirection(language)).toBe("rtl");
    }
  );

  it.each(["arab", "hebr", "thaa", "nkoo", "adlm", "syrc"])(
    "treats the %s script as right to left",
    (script) => {
      expect(getLocaleDirection(`en-${script}`)).toBe("rtl");
      expect(getLocaleDirection(`en_${script}`)).toBe("rtl");
    }
  );

  it("ignores extensions and variants when looking for a script", () => {
    expect(getLocaleDirection("ku-u-nu-arab")).toBe("ltr");
    expect(getLocaleDirection("ar-valencia")).toBe("rtl");
  });
});

describe("weekend info", () => {
  it("prefers getWeekInfo and converts ISO days to sorted unique getDay numbers", () => {
    const locale = mockLocale({
      getWeekInfo: () => ({ weekend: [7, 6, 6] }),
      weekInfo: { weekend: [1] }
    });
    expect(getLocaleWeekendDays("en_US")).toEqual([0, 6]);
    expect(locale).toHaveBeenCalledWith("en-US");
  });

  it("reads the weekInfo property when the method is missing", () => {
    mockLocale({ weekInfo: { weekend: [5, 4] } });
    expect(getLocaleWeekendDays("en")).toEqual([4, 5]);
  });

  it.each([{}, { weekInfo: {} }, { weekInfo: { weekend: [] } }, { getWeekInfo: () => undefined }])(
    "uses the static table for unusable info %#",
    (info) => {
      mockLocale(info);
      expect(getLocaleWeekendDays("fa")).toEqual([5]);
    }
  );

  it.each([
    ["fa", [5]],
    ["ps-AF", [5]],
    ["he", [5, 6]],
    ["iw", [5, 6]],
    ["ar", [5, 6]],
    ["ar-SA", [5, 6]],
    ["ar-MA", [0, 6]],
    ["ar-TN", [0, 6]],
    ["ar-LB", [0, 6]],
    ["ar-AE", [0, 6]],
    ["en-SA", [0, 6]]
  ])("falls back for %s", (tag, days) => {
    breakLocale();
    expect(getLocaleWeekendDays(tag)).toEqual(days);
  });
});

describe("default numerals", () => {
  const supported: CalendarNumerals[] = [
    "latn",
    "arab",
    "arabext",
    "deva",
    "beng",
    "guru",
    "gujr",
    "orya",
    "tamldec",
    "telu",
    "knda",
    "mlym",
    "thai",
    "mymr",
    "khmr",
    "geez",
    "laoo",
    "tibt",
    "hanidec"
  ];

  it.each(supported)("accepts %s from either locale info shape", (system) => {
    const locale = mockLocale({ getNumberingSystems: () => [system] });
    expect(getLocaleDefaultNumerals("fa_IR")).toBe(system);
    expect(locale).toHaveBeenCalledWith("fa-IR");
    locale.mockRestore();
    mockLocale({ numberingSystems: [system] });
    expect(getLocaleDefaultNumerals("fa-IR")).toBe(system);
  });

  it.each([{}, { numberingSystems: ["roman"] }, { getNumberingSystems: () => undefined }])(
    "uses the static table for unusable info %#",
    (info) => {
      mockLocale(info);
      expect(getLocaleDefaultNumerals("fa")).toBe("arabext");
    }
  );

  it.each(["sa", "eg", "kw", "qa", "bh", "om", "jo", "lb", "iq", "sy", "sd", "ye"])(
    "falls back to Arabic-Indic digits for ar-%s",
    (region) => {
      breakLocale();
      expect(getLocaleDefaultNumerals(`ar-${region}`)).toBe("arab");
      expect(getLocaleDefaultNumerals(`en-${region}`)).toBe("latn");
    }
  );

  it("falls back for Persian, Pashto and region-less Arabic", () => {
    breakLocale();
    expect(getLocaleDefaultNumerals("fa")).toBe("arabext");
    expect(getLocaleDefaultNumerals("ps")).toBe("arabext");
    expect(getLocaleDefaultNumerals("ar")).toBe("latn");
  });
});

describe("digit blocks", () => {
  it.each([
    0x0660, 0x06f0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0e50,
    0x0ed0, 0x0f20, 0x1040, 0x17e0, 0xff10
  ])("normalizes the whole block starting at %i and nothing around it", (zero) => {
    const block = String.fromCharCode(...Array.from({ length: 10 }, (_, i) => zero + i));
    expect(normalizeLocalizedDigits(block)).toBe("0123456789");
    const outside = String.fromCharCode(zero - 1, zero + 10);
    expect(normalizeLocalizedDigits(outside)).toBe(outside);
  });
});

describe("default calendar and segment order", () => {
  it.each([
    ["iw", "hebrew"],
    ["en-SA", "gregory"],
    ["ar", "gregory"]
  ])("%s defaults to %s", (tag, calendar) => {
    expect(getLocaleDefaultCalendar(tag)).toBe(calendar);
  });

  it.each([
    ["", "ymd"],
    ["ko", "ymd"],
    ["ja", "ymd"],
    ["zh-TW", "ymd"],
    ["en-US", "mdy"],
    ["en-GB", "dmy"],
    ["en", "dmy"],
    ["fr-US", "dmy"]
  ])("uses the static table for %s", (tag, order) => {
    vi.spyOn(Intl.DateTimeFormat, "supportedLocalesOf").mockReturnValue([]);
    expect(getLocaleDateSegmentOrder(tag)).toBe(order);
  });

  it("uses the static table when the support check throws", () => {
    vi.spyOn(Intl.DateTimeFormat, "supportedLocalesOf").mockImplementation(() => {
      throw new RangeError("unsupported");
    });
    expect(getLocaleDateSegmentOrder("ja")).toBe("ymd");
  });

  it("prefers the Intl order over the static table", () => {
    expect(getLocaleDateSegmentOrder("lt-LT")).toBe("ymd");
    expect(getLocaleDateSegmentOrder("en-PH")).toBe("mdy");
  });
});

describe("calendar date parts", () => {
  it("returns exactly the non-lunar fields and localizes only the era", () => {
    const date = new Date(2026, 4, 15);
    const base = { year: 2026, monthKey: "5", monthNumber: 5, day: 15 };
    const jaEra = new Intl.DateTimeFormat("ja-JP-u-ca-gregory-nu-latn", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      era: "short",
      timeZone: "UTC"
    })
      .formatToParts(new Date(Date.UTC(2026, 4, 15, 12)))
      .find((part) => part.type === "era")?.value;
    expect(jaEra).toBeTruthy();
    expect(jaEra).not.toBe("AD");
    expect(getCalendarDateParts(date, "gregory")).toStrictEqual({ era: "AD", ...base });
    expect(getCalendarDateParts(date, "gregory", "ja-JP")).toStrictEqual({ era: jaEra, ...base });
  });

  it("numbers the Hebrew months in common and leap years", () => {
    const lib = createCalendarDateLibOverrides("hebrew")!;
    const numbers = (sample: Date) =>
      lib.eachMonthOfInterval!({
        start: lib.startOfYear!(sample),
        end: lib.endOfYear!(sample)
      }).map((month) => getCalendarDateParts(month, "hebrew").monthNumber);
    expect(numbers(new Date(2025, 4, 15))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(numbers(new Date(2024, 4, 15))).toEqual([1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 12]);
  });
});

const NON_GREGORIAN: CalendarSystem[] = [
  "persian",
  "islamic-umalqura",
  "islamic-civil",
  "islamic-tbla",
  "islamic-rgsa",
  "hebrew",
  "chinese",
  "dangi",
  "indian",
  "ethiopic",
  "coptic"
];

describe.each(NON_GREGORIAN)("%s override boundaries", (calendar) => {
  const lib = createCalendarDateLibOverrides(calendar)!;
  const sample = at(2026, 5, 15);
  const parts = (date: Date) => getCalendarDateParts(date, calendar);

  it("caches the overrides", () => {
    expect(createCalendarDateLibOverrides(calendar)).toBe(lib);
  });

  it("returns the first and last instant of a month", () => {
    const start = lib.startOfMonth!(sample);
    const end = lib.endOfMonth!(sample);
    expect([start.getHours(), start.getMinutes(), start.getSeconds()]).toEqual([0, 0, 0]);
    expect(start.getMilliseconds()).toBe(0);
    expect([end.getHours(), end.getMinutes(), end.getSeconds()]).toEqual([23, 59, 59]);
    expect(end.getMilliseconds()).toBe(999);
    expect(parts(new Date(end.getTime() + 1)).day).toBe(1);
  });

  it("compares months and years by calendar fields", () => {
    const nextMonth = lib.addMonths!(sample, 1);
    const farAway = lib.setYear!(sample, lib.getYear!(sample) + 1);
    expect(lib.isSameMonth!(sample, lib.startOfMonth!(sample))).toBe(true);
    expect(lib.isSameMonth!(sample, nextMonth)).toBe(false);
    expect(lib.isSameMonth!(sample, farAway)).toBe(false);
    expect(lib.isSameYear!(sample, lib.startOfYear!(sample))).toBe(true);
    expect(lib.isSameYear!(sample, lib.endOfYear!(sample))).toBe(true);
    expect(lib.isSameYear!(sample, farAway)).toBe(false);
  });

  it("measures long month distances in both directions", () => {
    const later = lib.addMonths!(sample, 40);
    expect(lib.differenceInCalendarMonths!(later, sample)).toBe(40);
    expect(lib.differenceInCalendarMonths!(sample, later)).toBe(-40);
  });

  it("truncates fractional month amounts and keeps the time of day", () => {
    expect(lib.addMonths!(sample, 0)).toEqual(sample);
    expect(lib.addMonths!(sample, 1.7)).toEqual(lib.addMonths!(sample, 1));
    expect(lib.addMonths!(sample, -1.7)).toEqual(lib.addMonths!(sample, -1));
    const next = lib.addMonths!(sample, 1);
    expect([next.getHours(), next.getMinutes(), next.getSeconds()]).toEqual([14, 30, 45]);
    expect(next.getMilliseconds()).toBe(123);
  });

  it("overflows setMonth into the neighbouring years", () => {
    const first = lib.startOfYear!(sample);
    const count = getCalendarMonthsInYear(sample, calendar);
    const year = lib.getYear!(sample);
    expect(lib.getYear!(lib.setMonth!(sample, count))).toBe(year + 1);
    expect(lib.getMonth!(lib.setMonth!(sample, count))).toBe(0);
    expect(lib.getYear!(lib.setMonth!(sample, -1))).toBe(year - 1);
    expect(lib.isSameMonth!(lib.setMonth!(sample, -1), lib.addMonths!(first, -1))).toBe(true);
  });

  it("returns a copy for the current year and reaches distant years", () => {
    const year = lib.getYear!(sample);
    const same = lib.setYear!(sample, year);
    expect(same).not.toBe(sample);
    expect(same).toEqual(sample);
    expect(lib.getYear!(lib.setYear!(sample, year + 300))).toBe(year + 300);
    expect(lib.getYear!(lib.setYear!(sample, year - 300))).toBe(year - 300);
    expect(lib.addYears!(sample, 2)).toEqual(lib.setYear!(sample, year + 2));
    expect(lib.addYears!(sample, -2)).toEqual(lib.setYear!(sample, year - 2));
  });

  it("accepts timestamps, rejects invalid input and reverses intervals", () => {
    const end = lib.addMonths!(sample, 30);
    const months = lib.eachMonthOfInterval!({ start: sample.getTime(), end });
    expect(months).toHaveLength(31);
    expect(lib.eachMonthOfInterval!({ start: sample, end: end.getTime() })).toEqual(months);
    expect(lib.eachMonthOfInterval!({ start: sample, end: sample })).toEqual([
      lib.startOfMonth!(sample)
    ]);
    expect(lib.eachMonthOfInterval!({ start: end, end: sample })).toEqual([...months].reverse());
    const years = lib.eachYearOfInterval!({ start: sample.getTime(), end });
    expect(years[0]).toEqual(lib.startOfYear!(sample));
    expect(years.at(-1)).toEqual(lib.startOfYear!(end));
    expect(lib.eachYearOfInterval!({ start: end, end: sample })).toEqual([...years].reverse());
    for (const each of [lib.eachMonthOfInterval!, lib.eachYearOfInterval!]) {
      expect(each({ start: new Date(Number.NaN), end: sample })).toEqual([]);
      expect(each({ start: sample, end: new Date(Number.NaN) })).toEqual([]);
    }
  });

  it("keeps wall-clock dates separate from cached local years", () => {
    lib.startOfYear!(sample);
    const wall = new WallDate(Date.UTC(2026, 4, 15, 14, 30));
    const start = lib.startOfYear!(wall);
    expect(start).toBeInstanceOf(WallDate);
    expect(start.getHours()).toBe(0);
    expect(parts(start).day).toBe(1);
  });

  it("clamps month and day input", () => {
    const count = getCalendarMonthsInYear(sample, calendar);
    const days = getCalendarDaysInMonth(sample, calendar);
    const month = (value: number) =>
      lib.getMonth!(setCalendarDatePart(sample, calendar, "month", value));
    const day = (value: number) => parts(setCalendarDatePart(sample, calendar, "day", value)).day;
    expect([month(0), month(99)]).toEqual([0, count - 1]);
    expect([day(0), day(99)]).toEqual([1, days]);
  });
});

describe("lunisolar year changes", () => {
  it("moves ordinary Adar to Adar I of a leap year", () => {
    const common = at(2025, 3, 15);
    expect(getCalendarDateParts(common, "hebrew").monthKey).toBe("Adar");
    const leap = setCalendarDatePart(common, "hebrew", "year", 5787);
    expect(getCalendarDateParts(leap, "hebrew")).toMatchObject({ year: 5787, monthKey: "Adar I" });
  });

  it("moves a Chinese leap month to the regular month of the same number", () => {
    const leap = at(2025, 7, 28);
    const target = setCalendarDatePart(leap, "chinese", "year", 2026);
    expect(getCalendarDateParts(target, "chinese")).toMatchObject({
      year: 2026,
      monthNumber: 6,
      isLeapMonth: false
    });
  });

  it("clamps non-Gregorian year input to 1..9999", () => {
    const sample = at(2026, 5, 15);
    const year = (value: number) =>
      getCalendarDateParts(setCalendarDatePart(sample, "persian", "year", value), "persian").year;
    expect([year(0), year(-5), year(20000)]).toEqual([1, 1, 9999]);
  });
});

describe("Gregorian-aligned segments", () => {
  it("clamps month, day and year input", () => {
    const sample = at(2026, 1, 31);
    expect(setCalendarDatePart(sample, "gregory", "month", 4)).toEqual(at(2026, 4, 30));
    expect(setCalendarDatePart(sample, "gregory", "month", 0)).toEqual(sample);
    expect(setCalendarDatePart(sample, "gregory", "month", 13)).toEqual(at(2026, 12, 31));
    expect(setCalendarDatePart(sample, "gregory", "day", 0)).toEqual(at(2026, 1, 1));
    expect(setCalendarDatePart(sample, "gregory", "day", 99)).toEqual(sample);
    expect(setCalendarDatePart(sample, "gregory", "year", 20000).getFullYear()).toBe(9999);
    expect(setCalendarDatePart(sample, "gregory", "year", -20000).getFullYear()).toBe(-9999);
  });

  it("converts Buddhist and ROC years", () => {
    const sample = at(2026, 5, 15);
    expect(setCalendarDatePart(sample, "buddhist", "year", 2600)).toEqual(at(2057, 5, 15));
    expect(setCalendarDatePart(sample, "roc", "year", 1)).toEqual(at(1912, 5, 15));
    expect(setCalendarDatePart(at(1912, 5, 15), "roc", "year", 2)).toEqual(at(1913, 5, 15));
    for (const value of [0, -1, Number.NaN]) {
      expect(setCalendarDatePart(sample, "roc", "year", value)).toEqual(sample);
      expect(setCalendarDatePart(sample, "japanese", "year", value)).toEqual(sample);
    }
  });

  it.each([
    ["Meiji", at(1900, 10, 15), at(1912, 7, 29)],
    ["Taishō", at(1920, 1, 15), at(1926, 12, 24)],
    ["Shōwa", at(1930, 1, 15), at(1989, 1, 7)],
    ["Heisei", at(2000, 1, 15), at(2019, 4, 30)]
  ])("caps a %s year at the end of the era", (_era, sample, last) => {
    expect(setCalendarDatePart(sample, "japanese", "year", 99)).toEqual(last);
  });

  it.each([
    ["Taishō", at(1920, 1, 15), at(1912, 7, 30)],
    ["Shōwa", at(1930, 1, 15), at(1926, 12, 25)],
    ["Heisei", at(2000, 1, 2), at(1989, 1, 8)]
  ])("floors the first %s year at the start of the era", (_era, sample, first) => {
    expect(setCalendarDatePart(sample, "japanese", "year", 1)).toEqual(first);
  });

  it("treats the first day of the next era as outside the current one", () => {
    expect(setCalendarDatePart(at(2000, 5, 1), "japanese", "year", 31)).toEqual(at(2019, 4, 30));
  });

  it("steps years and months without mutating the input", () => {
    const sample = at(2024, 2, 29);
    expect(stepCalendarDatePart(sample, "buddhist", "year", 1)).toEqual(at(2025, 2, 28));
    expect(stepCalendarDatePart(sample, "japanese", "month", 1)).toEqual(at(2024, 3, 29));
    expect(stepCalendarDatePart(at(2026, 3, 31), "roc", "month", -1)).toEqual(at(2026, 2, 28));
    expect(stepCalendarDatePart(sample, "gregory", "day", -1)).toEqual(at(2024, 2, 28));
    expect(sample).toEqual(at(2024, 2, 29));
  });
});

describe("formatter output", () => {
  const sample = new Date(2026, 4, 15);

  it("defaults to en-US and the Gregorian calendar", () => {
    for (const formatters of [
      createCalendarFormatters(undefined, undefined, "latn"),
      createCalendarFormatters("gregory", undefined, "latn")
    ]) {
      expect(formatters.formatDay!(sample)).toBe("15");
      expect(formatters.formatCaption!(sample)).toBe("May 2026");
      expect(formatters.formatMonthDropdown!(sample)).toBe("May");
      expect(formatters.formatYearDropdown!(sample)).toBe("2026");
      expect(formatters.formatWeekdayName!(sample)).toBe("Fri");
    }
  });

  it("pins the Gregorian calendar for locales with their own", () => {
    const formatters = createCalendarFormatters(undefined, "th-TH", "latn");
    expect(formatters.formatYearDropdown!(sample)).toContain("2026");
  });

  it("adds the long era only to Japanese captions and years", () => {
    const japanese = createCalendarFormatters("japanese", "en-US");
    expect(japanese.formatCaption!(sample)).toContain("Reiwa");
    expect(japanese.formatYearDropdown!(sample)).toContain("Reiwa");
    expect(createCalendarFormatters("buddhist", "en-US").formatCaption!(sample)).toContain("May");
  });

  it("switches long weekday abbreviations to the narrow form", () => {
    const narrow = new Intl.DateTimeFormat("ar-u-ca-gregory", { weekday: "narrow" });
    const formatters = createCalendarFormatters("gregory", "ar", "latn");
    expect(formatters.formatWeekdayName!(sample)).toBe(narrow.format(sample));
  });

  it("keeps a dotted three-letter weekday abbreviation", () => {
    const short = new Intl.DateTimeFormat("de-u-ca-gregory", { weekday: "short" });
    const formatters = createCalendarFormatters("gregory", "de", "latn");
    expect(formatters.formatWeekdayName!(sample)).toBe(short.format(sample));
  });

  it("formats wall-clock dates in UTC", () => {
    const formatters = createCalendarFormatters("buddhist", "en-US");
    const late = new WallDate(Date.UTC(2026, 4, 31, 23, 30));
    const early = new WallDate(Date.UTC(2026, 4, 1, 0, 30));
    for (const [date, day] of [
      [late, "31"],
      [early, "1"]
    ] as const) {
      expect(formatters.formatDay!(date)).toBe(day);
      expect(formatters.formatCaption!(date)).toContain("May");
    }
    expect(formatters.formatWeekdayName!(late)).toBe("Sun");
  });
});

describe("additional calendar-systems edge cases", () => {
  // ---- Part 1: locale subtag parsing edge cases via public helpers ----
  it("treats 2-digit, 4-digit, and 3-letter non-region tags as non-matching regions", () => {
    breakLocale();
    // ar without a matching region uses the non-SAT_SUN Arabic fallback [5, 6]
    expect(getLocaleWeekendDays("ar-12")).toEqual([5, 6]);
    expect(getLocaleWeekendDays("ar-1234")).toEqual([5, 6]);
    expect(getLocaleWeekendDays("ar-abc")).toEqual([5, 6]);
    // 3-digit UN M.49 region is parsed as region, not matching SAT_SUN_ARABIC_REGIONS
    expect(getLocaleWeekendDays("ar-001")).toEqual([5, 6]);
    expect(getLocaleDefaultNumerals("ar-001")).toBe("latn");
    expect(getLocaleDefaultNumerals("ar-12")).toBe("latn");
    // 4-letter language tag alone is not treated as a script subtag
    expect(getLocaleDirection("arab")).toBe("ltr");
    expect(getLocaleDirection("en-arab")).toBe("rtl");
  });

  // ---- Part 2: getWeekInfo / getNumberingSystems returning undefined ----
  it("falls back to weekInfo when getWeekInfo returns undefined", () => {
    mockLocale({
      getWeekInfo: () => undefined,
      weekInfo: { weekend: [5, 6] }
    });
    expect(getLocaleWeekendDays("en-US")).toEqual([5, 6]);
  });

  it("falls back to static table when getWeekInfo returns undefined and weekInfo is absent", () => {
    mockLocale({ getWeekInfo: () => undefined });
    expect(getLocaleWeekendDays("fa")).toEqual([5]);
  });

  it("falls back to numberingSystems when getNumberingSystems returns undefined", () => {
    mockLocale({
      getNumberingSystems: () => undefined,
      numberingSystems: ["arab"]
    });
    expect(getLocaleDefaultNumerals("fa_IR")).toBe("arab");
  });

  it("falls back to static table when getNumberingSystems returns undefined and numberingSystems is absent", () => {
    mockLocale({ getNumberingSystems: () => undefined });
    expect(getLocaleDefaultNumerals("fa_IR")).toBe("arabext");
  });

  // ---- Part 3: ethiopic & coptic 13th month (Pagumen / Nasie) ----
  it.each(["ethiopic", "coptic"] as const)(
    "handles the 13th month in %s common and leap years",
    (calendar) => {
      const lib = createCalendarDateLibOverrides(calendar)!;
      // Sept 8, 2026 is inside the 5-day 13th month (common year)
      const common = at(2026, 9, 8);
      expect(getCalendarDateParts(common, calendar).monthNumber).toBe(13);
      expect(getCalendarDaysInMonth(common, calendar)).toBe(5);
      expect(getCalendarDateParts(lib.startOfMonth!(common), calendar)).toMatchObject({
        monthNumber: 13,
        day: 1
      });
      expect(getCalendarDateParts(lib.endOfMonth!(common), calendar)).toMatchObject({
        monthNumber: 13,
        day: 5
      });

      // Sept 8, 2023 is inside the 6-day 13th month (leap year)
      const leap = at(2023, 9, 8);
      expect(getCalendarDateParts(leap, calendar).monthNumber).toBe(13);
      expect(getCalendarDaysInMonth(leap, calendar)).toBe(6);
      expect(getCalendarDateParts(lib.endOfMonth!(leap), calendar)).toMatchObject({
        monthNumber: 13,
        day: 6
      });

      // Advancing from the 12th month enters the 13th month
      const twelfth = at(2026, 8, 15);
      expect(getCalendarDateParts(twelfth, calendar).monthNumber).toBe(12);
      expect(getCalendarDateParts(lib.addMonths!(twelfth, 1), calendar).monthNumber).toBe(13);
    }
  );

  // ---- Part 4: setYear in non-Gregorian calendars ----
  it.each(["persian", "hebrew", "islamic-umalqura", "chinese"] as const)(
    "setYear handles same year and +/-5 years for %s",
    (calendar) => {
      const lib = createCalendarDateLibOverrides(calendar)!;
      const sample = at(2026, 5, 15);
      const currentYear = lib.getYear!(sample);

      const same = lib.setYear!(sample, currentYear);
      expect(same).not.toBe(sample);
      expect(same.getTime()).toBe(sample.getTime());

      const plus5 = lib.setYear!(sample, currentYear + 5);
      expect(lib.getYear!(plus5)).toBe(currentYear + 5);

      const minus5 = lib.setYear!(sample, currentYear - 5);
      expect(lib.getYear!(minus5)).toBe(currentYear - 5);
    }
  );

  // ---- Part 5: eachMonthOfInterval / eachYearOfInterval start === end ----
  it("eachMonthOfInterval and eachYearOfInterval return 1 item when start equals end", () => {
    const lib = createCalendarDateLibOverrides("persian")!;
    const sample = at(2026, 5, 15);
    const months = lib.eachMonthOfInterval!({ start: sample, end: sample });
    expect(months).toHaveLength(1);
    expect(months[0]).toEqual(lib.startOfMonth!(sample));

    const years = lib.eachYearOfInterval!({ start: sample, end: sample });
    expect(years).toHaveLength(1);
    expect(years[0]).toEqual(lib.startOfYear!(sample));
  });

  // ---- Part 6: createCalendarFormatters for japanese vs gregory ----
  it("adds long era to japanese caption and year dropdown, and omits year dropdown for gregory", () => {
    const japanese = createCalendarFormatters("japanese", "en-US");
    const reiwa = new Date(2026, 4, 15);
    expect(japanese.formatCaption!(reiwa)).toContain("Reiwa");
    expect(japanese.formatYearDropdown!(reiwa)).toContain("Reiwa");

    const heisei = new Date(2019, 0, 1);
    expect(japanese.formatYearDropdown!(heisei)).toContain("Heisei");

    const buddhist = createCalendarFormatters("buddhist", "en-US");
    expect(buddhist.formatCaption!(reiwa)).not.toContain("Reiwa");
    expect(buddhist.formatYearDropdown!(reiwa)).not.toContain("Reiwa");
    const gregory = createCalendarFormatters("gregory", "en-US");
    expect(gregory.formatYearDropdown).toBeUndefined();
  });
});
