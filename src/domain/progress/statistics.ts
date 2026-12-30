import { addDays } from '../localDate.ts';
import { sessionsOf, type Progress } from './derive.ts';

export interface LanguageStatistics {
  lessons: number;
  reviews: number;
  /** Exercises answered in lessons and reviews. */
  answers: number;
  /** From 0 to 1. Missing until something is answered. */
  rightFirstTime: number | undefined;
}

export function languageStatistics(
  progress: Progress,
  language: string,
): LanguageStatistics {
  const sessions = sessionsOf(progress, language).filter(
    ({ start }) => start.content.kind !== 'placement',
  );
  const completed = sessions.filter((session) => session.completed);
  const first = sessions
    .flatMap(({ answers }) => answers)
    .filter(({ attempt }) => attempt === 1);
  return {
    lessons: new Set(
      completed.flatMap(({ start: { content } }) =>
        content.kind === 'lesson' ? [content.lessonId] : [],
      ),
    ).size,
    reviews: completed.filter(({ start }) => start.content.kind === 'review')
      .length,
    answers: first.length,
    rightFirstTime:
      first.length === 0
        ? undefined
        : first.filter(({ correct }) => correct).length / first.length,
  };
}

/** Sessions completed on each of the latest days, oldest first. */
export function recentActivity(
  progress: Progress,
  today: string,
  days: number,
): { date: string; sessions: number }[] {
  const counts = new Map<string, number>();
  for (const { date } of progress.completions) {
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - days + 1);
    return { date, sessions: counts.get(date) ?? 0 };
  });
}
