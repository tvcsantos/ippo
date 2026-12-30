import { expect, it } from 'vitest';
import { addDays, daysBetween, localDate, momentOf } from './localDate.ts';

it("uses the learner's date rather than the UTC date", () => {
  const at = '2026-01-01T02:00:00.000Z';
  expect(localDate(at, -5 * 60)).toBe('2025-12-31');
  expect(localDate(at, 9 * 60)).toBe('2026-01-01');
});

it('agrees with the date shown on the device', () => {
  const instant = new Date(2026, 6, 1, 0, 30);
  expect(momentOf(instant).date).toBe('2026-07-01');
});

it.each([
  ['2026-01-31', 1, '2026-02-01'],
  ['2028-02-28', 1, '2028-02-29'],
  ['2026-12-31', 30, '2027-01-30'],
  // Clocks change on this night in much of Europe.
  ['2026-03-28', 2, '2026-03-30'],
])('adds to %s %i days', (date, days, expected) => {
  expect(addDays(date, days)).toBe(expected);
  expect(daysBetween(date, expected)).toBe(days);
});
