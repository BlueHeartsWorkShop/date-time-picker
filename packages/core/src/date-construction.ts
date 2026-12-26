export function createLocalDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  ms = 0
): Date {
  // Seed the clock on a day without a transition before setting the target day.
  const date = new Date(2000, 0, 15, hour, minute, second, ms);
  const dayOffset = date.getDate() - 15;
  date.setFullYear(year, month, day + dayOffset);
  return date;
}

export function createUtcDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  ms = 0
): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(hour, minute, second, ms);
  return date;
}

/** A wall-clock date uses UTC storage so local-style calendar operations have no DST. */
export class WallDate extends Date {
  getFullYear() {
    return this.getUTCFullYear();
  }
  getMonth() {
    return this.getUTCMonth();
  }
  getDate() {
    return this.getUTCDate();
  }
  getDay() {
    return this.getUTCDay();
  }
  getHours() {
    return this.getUTCHours();
  }
  getMinutes() {
    return this.getUTCMinutes();
  }
  getSeconds() {
    return this.getUTCSeconds();
  }
  getMilliseconds() {
    return this.getUTCMilliseconds();
  }
  getTimezoneOffset() {
    return 0;
  }

  setFullYear(...args: Parameters<Date["setFullYear"]>) {
    return this.setUTCFullYear(...args);
  }
  setMonth(...args: Parameters<Date["setMonth"]>) {
    return this.setUTCMonth(...args);
  }
  setDate(day: number) {
    return this.setUTCDate(day);
  }
  setHours(...args: Parameters<Date["setHours"]>) {
    return this.setUTCHours(...args);
  }
  setMinutes(...args: Parameters<Date["setMinutes"]>) {
    return this.setUTCMinutes(...args);
  }
  setSeconds(...args: Parameters<Date["setSeconds"]>) {
    return this.setUTCSeconds(...args);
  }
  setMilliseconds(ms: number) {
    return this.setUTCMilliseconds(ms);
  }
}

/** A new date of the same class as `source` (keeps `WallDate`), like date-fns `constructFrom`. */
export function constructFrom(source: Date | undefined, value: Date | number | string): Date {
  const Ctor = (source instanceof Date ? source.constructor : Date) as new (
    value: Date | number | string
  ) => Date;
  return new Ctor(value);
}

export function addDays(date: Date, amount: number): Date {
  const next = constructFrom(date, date.getTime());
  if (Number.isNaN(amount)) return constructFrom(date, Number.NaN);
  if (amount) next.setDate(next.getDate() + amount);
  return next;
}

export function startOfDay(date: Date): Date {
  const next = constructFrom(date, date.getTime());
  next.setHours(0, 0, 0, 0);
  return next;
}
