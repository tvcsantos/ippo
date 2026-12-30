import { momentOf, type Moment } from '../domain/localDate.ts';

export function currentMoment(): Moment {
  return momentOf(new Date());
}

export function today(): string {
  return currentMoment().date;
}

/** Such as "Friday 2 January". */
export function formatDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}
