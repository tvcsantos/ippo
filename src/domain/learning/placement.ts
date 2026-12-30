import type { Course } from '../content/schema.ts';
import type { EventOf } from '../progress/events.ts';
import { learningRules } from './rules.ts';

export type PlacedLevel = EventOf<'levels-placed'>['levels'][number];

/**
 * Suggests starting levels from the answers in a placement quiz.
 *
 * Only first attempts without help count. Knowing a concept implies knowing
 * its prerequisites, unless the quiz tested those directly.
 */
export function scorePlacement(
  course: Course,
  answers: Pick<
    EventOf<'exercise-answered'>,
    'concepts' | 'correct' | 'attempt' | 'assisted'
  >[],
): PlacedLevel[] {
  const { knownLevel, partlyKnownLevel } = learningRules.placement;
  const results = new Map<string, boolean[]>();
  for (const answer of answers) {
    if (answer.attempt !== 1) continue;
    for (const concept of new Set(answer.concepts)) {
      const right = answer.correct && !answer.assisted;
      results.set(concept, [...(results.get(concept) ?? []), right]);
    }
  }

  const levels = new Map<string, number>();
  for (const [concept, outcomes] of results) {
    const share = outcomes.filter(Boolean).length / outcomes.length;
    levels.set(
      concept,
      share === 1 ? knownLevel : share >= 0.5 ? partlyKnownLevel : 0,
    );
  }

  const implyPrerequisites = (id: string) => {
    const concept = course.concepts.find((other) => other.id === id);
    for (const prerequisite of concept?.prerequisites ?? []) {
      if (levels.has(prerequisite)) continue;
      levels.set(prerequisite, knownLevel);
      implyPrerequisites(prerequisite);
    }
  };
  for (const [concept, level] of [...levels]) {
    if (level === knownLevel) implyPrerequisites(concept);
  }

  return course.concepts.flatMap(({ id }) => {
    const level = levels.get(id);
    return level === undefined ? [] : [{ concept: id, level }];
  });
}
