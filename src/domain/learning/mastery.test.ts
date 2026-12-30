import { describe, expect, it } from 'vitest';
import { applyAnswer, masteryKey, type MasteryByConcept } from './mastery.ts';

const answer = {
  language: 'rust',
  concepts: ['moves'],
  correct: true,
  attempt: 1,
  assisted: false,
  date: '2026-01-01',
};

function after(...changes: Partial<typeof answer>[]) {
  const mastery: MasteryByConcept = new Map();
  for (const change of changes) applyAnswer(mastery, { ...answer, ...change });
  return mastery;
}
const moves = (mastery: MasteryByConcept) =>
  mastery.get(masteryKey('rust', 'moves'));
const day = (number: number) => `2026-01-${String(number).padStart(2, '0')}`;

describe('concept mastery', () => {
  it('rises once a day', () => {
    expect(moves(after({}, {}))?.level).toBe(1);
    expect(moves(after({}, {}, { date: day(2) }))?.level).toBe(2);
  });

  it('stays between 0 and 5', () => {
    const week = Array.from({ length: 7 }, (_, i) => ({ date: day(i + 1) }));
    expect(moves(after(...week))?.level).toBe(5);
    expect(moves(after({ correct: false }))?.level).toBe(0);
  });

  it('falls by one after a mistake', () => {
    const twoDays = [{}, { date: day(2) }];
    const mistake = { correct: false, date: day(3) };
    expect(moves(after(...twoDays, mistake))?.level).toBe(1);
  });

  it('can recover from a mistake on the same day, but not go further', () => {
    const recovered = [{}, { correct: false }, {}, {}];
    expect(moves(after(...recovered))?.level).toBe(1);
  });

  it('ignores retries', () => {
    const retries = [
      { correct: false, attempt: 2 },
      { correct: true, attempt: 3 },
    ];
    expect(after({ correct: false }, ...retries)).toEqual(
      after({ correct: false }),
    );
    expect(after({}, ...retries)).toEqual(after({}));
  });

  it('does not rise with help, but does start the concept', () => {
    expect(moves(after({ assisted: true }))).toMatchObject({ level: 0 });
    expect(after({}, { assisted: true, date: day(2) })).toEqual(after({}));
  });

  it('still falls when a mistake is made with help', () => {
    expect(moves(after({}, { correct: false, assisted: true }))?.level).toBe(0);
  });

  it('tracks each concept and language separately', () => {
    const mastery = after(
      { concepts: ['moves', 'ownership'] },
      { language: 'go', correct: false },
    );
    expect(
      [...mastery.values()].map((m) => [m.language, m.concept, m.level]),
    ).toEqual([
      ['rust', 'moves', 1],
      ['rust', 'ownership', 1],
      ['go', 'moves', 0],
    ]);
  });
});
