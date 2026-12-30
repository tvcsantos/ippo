/** The numbers behind the learning rules. Change them here only. */
export const learningRules = {
  maxMastery: 5,
  /** Days until a concept is due again, by mastery level from 0. */
  reviewAfterDays: [0, 1, 3, 7, 14, 30],
} as const;
