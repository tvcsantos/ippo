declare module 'virtual:content' {
  import type { Highlights } from './domain/content/highlight.ts';
  import type { Course } from './domain/content/schema.ts';

  export const courses: Course[];
  /** Highlighted code by course ID. */
  export const highlights: Record<string, Highlights>;
}
