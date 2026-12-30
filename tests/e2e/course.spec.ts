import { expect, test, type Page } from '@playwright/test';
import { courseUrl } from '../../playwright.config.ts';
import { handlerFor } from '../../src/domain/exercises/registry.ts';
import { learningModes } from '../../src/domain/content/schema.ts';
import {
  resolveLesson,
  type ResolvedExercise,
} from '../../src/domain/learning/resolve.ts';
import { modeDescriptions } from '../../src/screens/modes.ts';
import { loadCourse } from '../../tools/content/load.ts';
import { expectHeading, press, startCourse } from '../support/app.ts';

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
      for (const { label, accept } of Object.values(step.blanks)) {
        await page.getByLabel(label, { exact: true }).fill(accept[0] ?? '');
      }
      break;
    case 'reorder-code': {
      const order = [...step.start];
      const rows = page.getByRole('list', { name: 'Code blocks' });
      for (const [target, { id }] of step.blocks.entries()) {
        for (let row = order.indexOf(id); row > target; row--) {
          await rows
            .getByRole('listitem')
            .nth(row)
            .getByRole('button', { name: 'Move up' })
            .click();
          order.splice(row - 1, 0, ...order.splice(row, 1));
        }
      }
      break;
    }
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

// Follows Ippo's own recommendations, so this also checks the lesson order.
for (const mode of learningModes) {
  test(`the whole course in the "${mode}" mode`, async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'desktop', 'A narrow screen is the hard case');
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 360, height: 740 });
    const { course } = await loadCourse('content/rust');
    const context = {
      mode,
      ...(mode === 'transition' && { familiarLanguage: 'kotlin' }),
    };

    await startCourse(page, modeDescriptions[mode].name, courseUrl);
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
