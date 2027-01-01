import type { Messages } from '../messages/index.ts';
import { momentOf, type Moment } from '../domain/localDate.ts';

export function currentMoment(): Moment {
  return momentOf(new Date());
}

export function today(): string {
  return currentMoment().date;
}

/** In the learner's language, such as "Friday 2 January". */
export function formatDate(date: string, messages: Messages): string {
  return messages.date(new Date(`${date}T12:00:00`));
}
