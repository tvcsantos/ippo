import { expect, it } from 'vitest';
import { toLocalDate } from './localDate';

it("uses the learner's date rather than the UTC date", () => {
  const instant = new Date('2026-01-01T02:00:00Z');

  expect(toLocalDate(instant, 'America/New_York')).toBe('2025-12-31');
  expect(toLocalDate(instant, 'Asia/Tokyo')).toBe('2026-01-01');
});
