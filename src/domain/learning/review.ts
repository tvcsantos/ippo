import { addDays } from '../localDate.ts';
import type { ConceptMastery, MasteryByConcept } from './mastery.ts';
import { learningRules } from './rules.ts';

/** The date a concept should be reviewed. Higher levels wait longer. */
export function reviewDate({ level, assessedOn }: ConceptMastery): string {
  return addDays(assessedOn, learningRules.reviewAfterDays[level] ?? 0);
}

/** Concepts to review today, the longest overdue and weakest first. */
export function dueConcepts(
  mastery: MasteryByConcept,
  language: string,
  today: string,
): ConceptMastery[] {
  return [...mastery.values()]
    .filter((m) => m.language === language && reviewDate(m) <= today)
    .sort(
      (a, b) =>
        reviewDate(a).localeCompare(reviewDate(b)) ||
        a.level - b.level ||
        a.concept.localeCompare(b.concept),
    );
}
