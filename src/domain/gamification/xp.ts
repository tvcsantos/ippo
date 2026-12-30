import type { Session } from '../progress/derive.ts';
import type { EventOf } from '../progress/events.ts';
import { gamificationRules } from './rules.ts';

export interface Xp {
  total: number;
  bySession: Map<string, number>;
  /** XP already given for something on a date, so it isn't given twice. */
  rewarded: Map<string, number>;
}

export function emptyXp(): Xp {
  return { total: 0, bySession: new Map(), rewarded: new Map() };
}

/**
 * Rewards a correct answer. Each exercise counts once a day, but getting it
 * right unaided later that day still earns the difference.
 */
export function rewardAnswer(
  xp: Xp,
  session: Session,
  answer: EventOf<'exercise-answered'>,
) {
  if (!answer.correct || isRepeatedLesson(xp, session, answer.date)) return;
  const key = `${answer.date}:exercise:${answer.language}:${answer.exercise}`;
  const { unaidedAnswer, otherAnswer } = gamificationRules.xp;
  const unaided = answer.attempt === 1 && !answer.assisted;
  const amount = unaided ? unaidedAnswer : otherAnswer;
  const earlier = xp.rewarded.get(key) ?? 0;
  if (amount <= earlier) return;
  xp.rewarded.set(key, amount);
  add(xp, session, amount - earlier);
}

/** Rewards finishing a lesson once a day, and any review that earned XP. */
export function rewardCompletion(xp: Xp, session: Session, date: string) {
  const { content } = session.start;
  if (content.kind === 'placement') return;
  if (content.kind === 'lesson') {
    if (isRepeatedLesson(xp, session, date)) return;
    xp.rewarded.set(
      lessonKey(session, content.lessonId, date),
      gamificationRules.xp.completedSession,
    );
  } else if (!xp.bySession.has(session.id)) {
    return;
  }
  add(xp, session, gamificationRules.xp.completedSession);
}

function isRepeatedLesson(xp: Xp, session: Session, date: string): boolean {
  const { content } = session.start;
  return (
    content.kind === 'lesson' &&
    xp.rewarded.has(lessonKey(session, content.lessonId, date))
  );
}

function lessonKey(session: Session, lessonId: string, date: string): string {
  return `${date}:lesson:${session.language}:${lessonId}`;
}

function add(xp: Xp, session: Session, amount: number) {
  xp.total += amount;
  xp.bySession.set(session.id, (xp.bySession.get(session.id) ?? 0) + amount);
}

export interface Level {
  /** Starts at 1. */
  level: number;
  /** XP earned since reaching this level. */
  earned: number;
  /** XP between this level and the next. */
  needed: number;
}

/** Level 2 takes 100 XP, level 3 another 200, level 4 another 300. */
export function levelFor(total: number): Level {
  let level = 1;
  let earned = total;
  while (earned >= level * gamificationRules.xpLevelStep) {
    earned -= level * gamificationRules.xpLevelStep;
    level += 1;
  }
  return { level, earned, needed: level * gamificationRules.xpLevelStep };
}
