/** The numbers behind XP and levels. Change them here only. */
export const gamificationRules = {
  xp: {
    /** Right first time, without help. */
    unaidedAnswer: 10,
    /** Right after a retry or with help. */
    otherAnswer: 5,
    completedSession: 20,
  },
  /** Each level needs this much more XP than the one before. */
  xpLevelStep: 100,
} as const;
