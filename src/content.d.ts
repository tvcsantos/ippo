declare module 'virtual:content' {
  import type { Highlights } from './domain/content/highlight.ts';
  import type { Images } from './domain/content/images.ts';
  import type { TranslatedLocale } from './domain/content/locales.ts';
  import type { Course } from './domain/content/schema.ts';

  export interface CourseText {
    course: Course;
    /** Where this text was downloaded from. */
    url: string;
  }
  /** What a course has in common in every language. */
  export interface CourseAssets {
    /** Code with its colours. */
    highlights: Highlights;
    images: Images;
  }
  export interface CourseLoader {
    id: string;
    texts: { en: () => Promise<CourseText> } & Partial<
      Record<TranslatedLocale, () => Promise<CourseText>>
    >;
    assets: () => Promise<CourseAssets>;
  }

  export const courses: CourseLoader[];
}
