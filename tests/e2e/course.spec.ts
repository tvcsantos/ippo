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
import { expectHeading, press, startCourse } from '../support/app.ts';

async function putInOrder(
  page: Page,
  list: string,
  start: string[],
  items: { id: string }[],
) {
  const order = [...start];
  const rows = page.getByRole('list', { name: list }).getByRole('listitem');
  for (const [target, { id }] of items.entries()) {
    for (let row = order.indexOf(id); row > target; row--) {
      await rows.nth(row).getByRole('button', { name: 'Move up' }).click();
      order.splice(row - 1, 0, ...order.splice(row, 1));
    }
  }
}

/** Gives the right answer through the real controls. */
async function answer(page: Page, { step }: ResolvedExercise) {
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
        .getByRole('radio', { name: step.answer ? 'True' : 'False' })
        .check();
      break;
    case 'predict-output':
      await page
        .getByLabel('Output', { exact: true })
        .fill(step.snippet.expect.output);
      break;
    case 'fill-code':
    case 'fill-text':
      for (const { label, accept } of Object.values(step.blanks)) {
        await page.getByLabel(label, { exact: true }).fill(accept[0] ?? '');
      }
      break;
    case 'reorder-code':
      await putInOrder(page, 'Code blocks', step.start, step.blocks);
      break;
    case 'order-items':
      await putInOrder(page, 'Your order', step.start, step.items);
      break;
    case 'match-pairs': {
      const side = (name: string) =>
        page.getByRole('list', { name }).getByRole('button');
      for (const [index, { id }] of step.pairs.entries()) {
        await side('Items').nth(index).click();
        await side('Matches').nth(step.start.indexOf(id)).click();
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

const courses = await Promise.all(
  [
    'content/rust',
    'content/ai',
    'content/electricity',
    'content/electronics',
  ].map(async (directory) => {
    const { course } = await loadCourse(directory);
    return course;
  }),
);

// Follows Ippo's own recommendations, so this also checks the lesson order.
for (const course of courses) {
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

      const { name } = modeDescriptionsFor(course)[mode];
      await startCourse(page, name, courseUrl, course.name);
      for (const lesson of course.units.flatMap((unit) => unit.lessons)) {
        await expect(
          page.getByRole('heading', { level: 2, name: lesson.title }),
        ).toBeVisible();
        await press(page, 'Start lesson');
        for (const resolved of resolveLesson(lesson, context)) {
          if (resolved.step.type !== 'explanation') {
            await answer(page, resolved as ResolvedExercise);
            await press(page, 'Check answer');
            await expect(
              page.getByText('Correct', { exact: true }),
              resolved.ref,
            ).toBeVisible();
          }
          await expectToFit(page, resolved.ref);
          await press(page, 'Continue');
        }
        await expectHeading(page, 'Lesson complete');
        await press(page, 'Back to home');
      }
      await expect(page.getByText('You’re up to date')).toBeVisible();
    });
  }
}
