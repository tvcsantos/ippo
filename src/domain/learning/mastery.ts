import type { EventOf } from '../progress/events.ts';
import { learningRules } from './rules.ts';

/** What the learner's answers show about one concept. */
export interface ConceptMastery {
  language: string;
  concept: string;
  /** From 0 to 5. */
  level: number;
  /** Date of the latest answer that says how well the concept is known. */
  assessedOn: string;
  /** Date of the latest rise, which can happen once a day. */
  raisedOn?: string | undefined;
}

export type MasteryByConcept = Map<string, ConceptMastery>;

/** Mastery belongs to a language and concept, whatever the learning mode. */
export function masteryKey(language: string, concept: string): string {
  return `${language}:${concept}`;
}

/**
 * Updates the mastery of each concept in an exercise.
 *
 * Only the first attempt in a session counts. A mistake lowers the level by
 * one. A correct answer without help raises it by one, at most once a day.
 */
export function applyAnswer(
  mastery: MasteryByConcept,
  answer: Pick<
    EventOf<'exercise-answered'>,
    'language' | 'concepts' | 'correct' | 'attempt' | 'assisted' | 'date'
  >,
) {
  if (answer.attempt !== 1) return;
  const { language, date } = answer;

  for (const concept of new Set(answer.concepts)) {
    const key = masteryKey(language, concept);
    const known = mastery.get(key);
    const current = known ?? { language, concept, level: 0, assessedOn: date };

    if (!answer.correct) {
      mastery.set(key, {
        ...current,
        level: Math.max(0, current.level - 1),
        assessedOn: date,
      });
    } else if (answer.assisted) {
      // Help says little either way, so it only marks the concept as started.
      if (!known) mastery.set(key, current);
    } else {
      const raise = current.raisedOn !== date;
      mastery.set(key, {
        ...current,
        level: Math.min(
          learningRules.maxMastery,
          current.level + (raise ? 1 : 0),
        ),
        assessedOn: date,
        raisedOn: date,
      });
    }
  }
}
