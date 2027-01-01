/** Validates course folders and lists every problem found. */
import { ContentError, loadCourse } from './content/load.ts';

const directories = process.argv.slice(2);
if (directories.length === 0) throw new Error('Name a course folder to check');

for (const directory of directories) {
  try {
    const { course, translations } = await loadCourse(directory);
    const lessons = course.units.flatMap((unit) => unit.lessons);
    const steps = lessons.flatMap((lesson) => lesson.steps);
    console.log(
      `${directory}: valid (lessons: ${lessons.length}, steps: ${steps.length})`,
    );
    for (const [locale, translation] of Object.entries(translations)) {
      const missing = translation.course.untranslated?.length ?? 0;
      console.log(
        `  ${locale}: ${lessons.length - missing} of ${lessons.length} lessons translated`,
      );
      // Learners still get something correct, so these don't fail the check.
      for (const warning of translation.warnings) {
        console.warn(`  warning: ${warning}`);
      }
    }
  } catch (error) {
    if (!(error instanceof ContentError)) throw error;
    console.error(
      [`${directory}: invalid`, ...error.problems]
        .join('\n')
        .replaceAll('\n', '\n  '),
    );
    process.exitCode = 1;
  }
}
