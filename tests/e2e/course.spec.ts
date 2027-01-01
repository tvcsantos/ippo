import { expect, test, type Page } from '@playwright/test';
import { courseUrl } from '../../playwright.config.ts';
import { handlerFor } from '../../src/domain/exercises/registry.ts';
import { modesFor } from '../../src/domain/content/course.ts';
import {
  resolveLesson,
  type ResolvedExercise,
} from '../../src/domain/learning/resolve.ts';
import { modeDescriptionsFor } from '../../src/screens/modes.ts';
import { loadCourse } from '../../tools/content/load.ts';
import type { Course } from '../../src/domain/content/schema.ts';
import { en, type Messages } from '../../src/messages/en.ts';
import { messages as ptPT } from '../../src/messages/pt-PT.ts';
import { expectHeading, press } from '../support/app.ts';

async function putInOrder(
  page: Page,
  list: string,
  start: string[],
  items: { id: string }[],
  { exercise }: Messages,
) {
  const order = [...start];
  const rows = page.getByRole('list', { name: list }).getByRole('listitem');
  for (const [target, { id }] of items.entries()) {
    for (let row = order.indexOf(id); row > target; row--) {
      await rows
        .nth(row)
        .getByRole('button', { name: exercise.moveUp('') })
        .click();
      order.splice(row - 1, 0, ...order.splice(row, 1));
    }
  }
}

/** Gives the right answer through the real controls. */
async function answer(
  page: Page,
  { step }: ResolvedExercise,
  messages: Messages,
) {
  const { exercise } = messages;
  const solution = handlerFor(step).solution(step);
  switch (step.type) {
    case 'multiple-choice':
    case 'multiple-answer': {
      const right = Array.isArray(solution) ? solution : [solution];
      const kind = step.type === 'multiple-choice' ? 'radio' : 'checkbox';
      for (const [index, { id }] of step.options.entries()) {
        if (right.includes(id)) await page.getByRole(kind).nth(index).check();
      }
      break;
    }
    case 'true-false':
      await page
        .getByRole('radio', {
          name: step.answer ? exercise.true : exercise.false,
        })
        .check();
      break;
    case 'predict-output':
      await page
        .getByLabel(exercise.output, { exact: true })
        .fill(step.snippet.expect.output);
      break;
    case 'fill-code':
    case 'fill-text':
      for (const { label, accept } of Object.values(step.blanks)) {
        await page.getByLabel(label, { exact: true }).fill(accept[0] ?? '');
      }
      break;
    case 'reorder-code':
      await putInOrder(
        page,
        exercise.codeBlocks,
        step.start,
        step.blocks,
        messages,
      );
      break;
    case 'order-items':
      await putInOrder(
        page,
        exercise.yourOrder,
        step.start,
        step.items,
        messages,
      );
      break;
    case 'match-pairs': {
      const side = (name: string) =>
        page.getByRole('list', { name }).getByRole('button');
      for (const [index, { id }] of step.pairs.entries()) {
        await side(exercise.items).nth(index).click();
        await side(exercise.matches).nth(step.start.indexOf(id)).click();
      }
    }
  }
}

async function expectToFit(page: Page, where: string) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow, `${where} scrolls sideways`).toBe(0);
}

interface Subject {
  course: Course;
  messages: Messages;
}

const translated = { 'pt-PT': ptPT };

// Each course in every language it has.
const subjects = (
  await Promise.all(
    [
      'content/rust',
      'content/ai',
      'content/electricity',
      'content/electronics',
    ].map(async (directory): Promise<Subject[]> => {
      const { course, translations } = await loadCourse(directory);
      return [
        { course, messages: en },
        ...Object.entries(translated).flatMap(([locale, messages]) => {
          const translation = translations[locale as keyof typeof translated];
          return translation ? [{ course: translation.course, messages }] : [];
        }),
      ];
    }),
  )
).flat();

// Follows Ippo's own recommendations, so this also checks the lesson order.
for (const { course, messages } of subjects) {
  const { locale = 'en' } = course;
  test.describe(locale, () => {
    test.use({ locale });

    for (const mode of modesFor(course)) {
      test(`the whole ${course.name} course in the "${mode}" mode`, async ({
        page,
      }, { project }) => {
        test.skip(project.name !== 'phone', 'One narrow screen is enough');
        test.setTimeout(120_000);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize({ width: 360, height: 740 });
        const context = {
          mode,
          ...(mode === 'transition' && { familiarLanguage: 'kotlin' }),
        };

        const { name } = modeDescriptionsFor(course, messages)[mode];
        await page.goto(courseUrl);
        await page.getByRole('radio', { name: course.name }).check();
        await page.getByRole('radio', { name }).check();
        await press(page, messages.enrol.start);
        for (const lesson of course.units.flatMap((unit) => unit.lessons)) {
          await expect(
            page.getByRole('heading', { level: 2, name: lesson.title }),
          ).toBeVisible();
          await press(page, messages.lesson.start);
          for (const resolved of resolveLesson(lesson, context)) {
            if (resolved.step.type !== 'explanation') {
              await answer(page, resolved as ResolvedExercise, messages);
              await press(page, messages.exercise.check);
              await expect(
                page.getByText(messages.exercise.correct, { exact: true }),
                resolved.ref,
              ).toBeVisible();
            }
            await expectToFit(page, resolved.ref);
            await press(page, messages.continue);
          }
          await expectHeading(page, messages.session.lessonComplete);
          await press(page, messages.session.backToHome);
        }
        await expect(page.getByText(messages.home.upToDate)).toBeVisible();
      });
    }
  });
}
