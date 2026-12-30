import { expect, it } from 'vitest';
import {
  applyAnswer,
  masteryKey,
  type ConceptMastery,
  type MasteryByConcept,
} from './mastery.ts';
import { addDays, dueConcepts, reviewDate } from './review.ts';
import { learningRules } from './rules.ts';

const concept = (
  name: string,
  level: number,
  assessedOn = '2026-01-10',
  language = 'rust',
): ConceptMastery => ({ language, concept: name, level, assessedOn });

const byConcept = (...items: ConceptMastery[]): MasteryByConcept =>
  new Map(items.map((m) => [masteryKey(m.language, m.concept), m]));

const due = (mastery: MasteryByConcept, today: string) =>
  dueConcepts(mastery, 'rust', today).map((m) => m.concept);

it.each([
  ['2026-01-31', 1, '2026-02-01'],
  ['2028-02-28', 1, '2028-02-29'],
  ['2026-12-31', 30, '2027-01-30'],
  // Clocks change on this night in much of Europe.
  ['2026-03-28', 2, '2026-03-30'],
])('adds to %s %i days', (date, days, expected) => {
  expect(addDays(date, days)).toBe(expected);
});

it.each([
  [0, '2026-01-10'],
  [1, '2026-01-11'],
  [2, '2026-01-13'],
  [3, '2026-01-17'],
  [4, '2026-01-24'],
  [5, '2026-02-09'],
])('schedules level %i for %s', (level, expected) => {
  expect(reviewDate(concept('moves', level))).toBe(expected);
});

it('has a wait for every level', () => {
  expect(learningRules.reviewAfterDays).toHaveLength(
    learningRules.maxMastery + 1,
  );
});

it('is due from the review date onwards', () => {
  const mastery = byConcept(concept('moves', 1));
  expect(due(mastery, '2026-01-10')).toEqual([]);
  expect(due(mastery, '2026-01-11')).toEqual(['moves']);
  expect(due(mastery, '2026-03-01')).toEqual(['moves']);
});

it('puts the longest overdue first, then the weakest', () => {
  const mastery = byConcept(
    concept('later', 5, '2025-12-15'),
    concept('strong', 2, '2026-01-07'),
    concept('weak', 0, '2026-01-10'),
    concept('oldest', 1, '2026-01-01'),
    concept('other-language', 0, '2026-01-01', 'go'),
  );
  expect(due(mastery, '2026-01-14')).toEqual([
    'oldest',
    'weak',
    'strong',
    'later',
  ]);
});

it('waits longer after a success and less after a mistake', () => {
  const mastery: MasteryByConcept = new Map();
  const answer = (date: string, correct: boolean, assisted = false) => {
    applyAnswer(mastery, {
      language: 'rust',
      concepts: ['moves'],
      attempt: 1,
      date,
      correct,
      assisted,
    });
    const result = mastery.get(masteryKey('rust', 'moves'));
    return result && reviewDate(result);
  };

  expect(answer('2026-01-01', true)).toBe('2026-01-02');
  expect(answer('2026-01-02', true)).toBe('2026-01-05');
  // Needing a hint does not postpone the review.
  expect(answer('2026-01-05', true, true)).toBe('2026-01-05');
  expect(answer('2026-01-05', false)).toBe('2026-01-06');
});
