import type { Course } from '../domain/content/schema.ts';
import type { Messages } from '../messages/index.ts';

/** Describes each mode in words that suit the subject. */
export function modeDescriptionsFor(
  course: Pick<Course, 'codeLanguage'>,
  { modes }: Messages,
) {
  return course.codeLanguage === undefined ? modes.general : modes.programming;
}
