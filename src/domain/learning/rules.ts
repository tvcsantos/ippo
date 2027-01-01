/** The numbers behind the learning rules. Change them here only. */
export const learningRules = {
  maxMastery: 5,
  /** Days until a concept is due again, by mastery level from 0. */
  reviewAfterDays: [0, 1, 3, 7, 14, 30],
  /** Mastery a prerequisite needs before a lesson is recommended. */
  prerequisiteLevel: 1,
  /** Exercise difficulty (1 to 3) to aim for, by mastery level from 0. */
  difficultyByLevel: [1, 1, 2, 2, 3, 3],
  reviewLength: 10,
  reviewExercisesPerConcept: 3,
  /** Concepts up to this level count as weak in practice. */
  weakLevel: 2,
  placement: {
    /** Starting level when every answer about a concept is right. */
    knownLevel: 3,
    /** Starting level when at least half are right. */
    partlyKnownLevel: 1,
    /** Wrong answers in a row that rule out the questions building on them. */
    skipAfterWrong: 3,
  },
} as const;
