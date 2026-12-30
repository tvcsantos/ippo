/** A point in time as the learner experienced it. */
export interface Moment {
  /** ISO timestamp in UTC. */
  at: string;
  /** Calendar date (YYYY-MM-DD) where the learner was. */
  date: string;
  /** Minutes ahead of UTC. Missing in the oldest records. */
  offset?: number | undefined;
}

const minuteInMs = 60_000;
const dayInMs = 24 * 60 * minuteInMs;

/** The calendar date of an instant, given the minutes ahead of UTC. */
export function localDate(at: string, offset: number): string {
  return new Date(Date.parse(at) + offset * minuteInMs)
    .toISOString()
    .slice(0, 10);
}

/** An instant in the device's own time zone. */
export function momentOf(instant: Date): Moment & { offset: number } {
  const at = instant.toISOString();
  const offset = 0 - instant.getTimezoneOffset();
  return { at, offset, date: localDate(at, offset) };
}

/** Adds days to a calendar date. */
export function addDays(date: string, days: number): string {
  // UTC has no clock changes, so every day has the same length.
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * dayInMs)
    .toISOString()
    .slice(0, 10);
}

/** Calendar days from one date to another. */
export function daysBetween(from: string, to: string): number {
  return (
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / dayInMs
  );
}
