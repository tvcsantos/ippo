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
  /** Level at the start of that date, which limits how far it can rise. */
  levelBefore: number;
  /** Starting level from a placement quiz, if there was one. */
  placedLevel?: number | undefined;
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
 * one. A correct answer without help raises it by one, up to one level above
 * where the day started.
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
    const current = known ?? {
      language,
      concept,
      level: 0,
      levelBefore: 0,
      assessedOn: date,
    };
    const levelBefore =
      current.assessedOn === date ? current.levelBefore : current.level;

    if (!answer.correct) {
      mastery.set(key, {
        ...current,
        level: Math.max(0, current.level - 1),
        levelBefore,
        assessedOn: date,
      });
    } else if (answer.assisted) {
      // Help says little either way, so it only marks the concept as started.
      if (!known) mastery.set(key, current);
    } else {
      mastery.set(key, {
        ...current,
        level: Math.min(
          learningRules.maxMastery,
          levelBefore + 1,
          current.level + 1,
        ),
        levelBefore,
        assessedOn: date,
      });
    }
  }
}

/** Applies starting levels from a placement quiz. Never lowers a level. */
export function applyPlacement(
  mastery: MasteryByConcept,
  { language, levels, date }: EventOf<'levels-placed'>,
) {
  for (const { concept, level: placedLevel } of levels) {
    const key = masteryKey(language, concept);
    const known = mastery.get(key);
    const level = Math.max(known?.level ?? 0, placedLevel);
    mastery.set(key, {
      language,
      concept,
      level,
      levelBefore: level,
      assessedOn: date,
      placedLevel,
    });
  }
}
