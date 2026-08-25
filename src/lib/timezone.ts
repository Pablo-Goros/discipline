function calendarParts(date: Date, timeZone: string): Record<string, string> {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );
}

export function isIanaTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Returns a stable SQL-DATE-shaped calendar day in the supplied IANA zone. */
export function localCalendarDate(timeZone: string, now = new Date()): string {
  if (!isIanaTimeZone(timeZone)) {
    throw new RangeError(`Unsupported IANA time zone: ${timeZone}`);
  }

  const parts = calendarParts(now, timeZone);
  const year = parts.year;
  const month = parts.month;
  const day = parts.day;

  if (!year || !month || !day) {
    throw new Error("Unable to determine local calendar date.");
  }

  return `${year}-${month}-${day}`;
}

export function timezoneChangePreview(
  previousTimeZone: string,
  nextTimeZone: string,
  now = new Date(),
) {
  return {
    previousDate: localCalendarDate(previousTimeZone, now),
    nextDate: localCalendarDate(nextTimeZone, now),
  };
}
