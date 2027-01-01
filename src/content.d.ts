declare module 'virtual:content' {
  // Imports at the top of a module declaration can't be relative. TypeScript
  // would quietly treat these types as `any`.
  type Highlights = import('./domain/content/highlight.ts').Highlights;
  type Images = import('./domain/content/images.ts').Images;
  type Locale = import('./domain/content/locales.ts').Locale;
  type TranslatedLocale =
    import('./domain/content/locales.ts').TranslatedLocale;
  type Course = import('./domain/content/schema.ts').Course;
  type CourseSummary = import('./domain/content/schema.ts').CourseSummary;

  /** Loads a file that only learners of one course need, with its address. */
  export type ContentFile<T> = () => Promise<T & { url: string }>;
  export interface CourseText {
    course: Course;
  }
  /** What a course has in common in every language. */
  export interface CourseAssets {
    /** Code with its colours. */
    highlights: Highlights;
    images: Images;
  }
  export interface CourseFiles {
    id: string;
    texts: { en: ContentFile<CourseText> } & Partial<
      Record<TranslatedLocale, ContentFile<CourseText>>
    >;
    assets: ContentFile<CourseAssets>;
  }

  export const courses: CourseFiles[];
  /** Describes every course, in each language. */
  export const catalogues: Record<
    Locale,
    () => Promise<{ catalogue: CourseSummary[] }>
  >;
}
