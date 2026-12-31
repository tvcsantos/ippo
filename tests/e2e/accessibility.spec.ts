import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { samplesUrl } from '../../playwright.config.ts';
import {
  button,
  choose,
  expectHeading,
  fill,
  finishRefresher,
  nextControl,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

async function expectAccessible(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const problems = violations.map(
    ({ id, help, nodes }) =>
      `${id}: ${help} (${nodes.map(({ target }) => target.join(' ')).join(', ')})`,
  );
  expect.soft(problems, where).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    // Colours are measured once movement has finished.
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    test('onboarding passes the axe checks', async ({ page }) => {
      await page.goto('./');
      await expectAccessible(page, 'onboarding');
      await page.getByText('Used Ippo before?').click();
      await page.getByRole('radio', { name: 'Language transition' }).check();
      await expectAccessible(page, 'onboarding with every option');
    });

    test('a lesson passes the axe checks', async ({ page }) => {
      await startCourse(page, 'Language transition');
      await press(page, 'Start lesson');
      await expectAccessible(page, 'explanation');
      await press(page, 'Continue');
      await expectAccessible(page, 'exercise');
      await press(page, 'Show hint');
      await fill(page, 'Output', 'wrong');
      await expectAccessible(page, 'wrong answer');
      await press(page, 'Show answer');
      await expectAccessible(page, 'shown answer');
      await press(page, 'Continue');
      await choose(page, 'compile');
      await expectAccessible(page, 'correct answer');
    });

    test('the main screens pass the axe checks', async ({ page }) => {
      await startCourse(page, 'Refresher');
      await expectAccessible(page, 'home');
      // Practice and the profile show more once something is answered.
      await press(page, 'Start lesson');
      await fill(page, 'Output', 'small steps');
      await press(page, 'Leave');
      await visit(page, 'Path');
      await expectAccessible(page, 'path');
      await visit(page, 'Practice');
      await expectAccessible(page, 'practice');
      await visit(page, 'Profile');
      await expectAccessible(page, 'profile');
      await visit(page, 'Settings');
      await expectAccessible(page, 'settings');
      await visit(page, 'Home');
      await page.getByRole('link', { name: 'Courses' }).click();
      await expectAccessible(page, 'courses');
    });

    test('a finished lesson passes the axe checks', async ({ page }) => {
      await startCourse(page, 'Refresher');
      await press(page, 'Start lesson');
      await finishRefresher(page);
      await expectAccessible(page, 'summary');
    });

    test('the other exercise types pass the axe checks', async ({ page }) => {
      await startCourse(page, 'From scratch', samplesUrl);
      await press(page, 'Start lesson');
      await expectAccessible(page, 'multiple answer');
      await page.getByRole('checkbox').first().check();
      await press(page, 'Check answer');
      await press(page, 'Show answer');
      await press(page, 'Continue');
      await page.getByRole('radio').first().check();
      await press(page, 'Check answer');
      await press(page, 'Continue');
      await expectAccessible(page, 'reorder code');
      await press(page, 'Check answer');
      await press(page, 'Show answer');
      await press(page, 'Continue');
      await expectAccessible(page, 'match pairs');
      const side = (name: string) =>
        page.getByRole('list', { name }).getByRole('button');
      for (let pair = 0; pair < 3; pair++) {
        await side('Items').nth(pair).click();
        await side('Matches').nth(pair).click();
      }
      await press(page, 'Check answer');
      await press(page, 'Show answer');
      await press(page, 'Continue');
      await expectAccessible(page, 'order items');
      await press(page, 'Check answer');
      await press(page, 'Show answer');
      await press(page, 'Continue');
      await expectAccessible(page, 'fill in the text');
    });
  });
}

test('screen readers hear where they are and what each control does', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Welcome · Ippo');
  await startCourse(page, 'Refresher', samplesUrl);
  await expect(page).toHaveTitle('Home · Ippo');
  await visit(page, 'Path');
  await expect(page).toHaveTitle('Path · Ippo');
  await press(page, 'Start lesson');
  await expect(page).toHaveTitle('Exercise types · Ippo');

  await page.getByRole('checkbox').first().check();
  await press(page, 'Check answer');
  await expect(page.getByRole('status')).toContainText(['Not quite']);
  await press(page, 'Show answer');
  await press(page, 'Continue');
  await page.getByRole('radio').first().check();
  await press(page, 'Check answer');
  await expect(page.getByRole('status')).toContainText(['Correct']);
  await press(page, 'Continue');
  await expect(
    button(page, 'Move up: let first = String::from("tea");'),
  ).toBeVisible();
});

/** Moves through the page like a keyboard user until a control has focus. */
async function tabTo(page: Page, browserName: string, name: string | RegExp) {
  const target = page
    .getByRole('button', { name })
    .or(page.getByRole('link', { name }))
    .or(page.getByRole('radio', { name }))
    .or(page.getByLabel(name, { exact: true }))
    .first();
  await expect(target).toBeVisible();
  for (let presses = 0; presses < 60; presses++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press(nextControl(browserName));
  }
  throw new Error(`The keyboard can't reach ${String(name)}`);
}

test('onboarding and a lesson work with the keyboard alone', async ({
  page,
  browserName,
}) => {
  const activate = async (name: string | RegExp) => {
    await tabTo(page, browserName, name);
    await page.keyboard.press('Enter');
  };
  /** Selects an option by its position in the group. */
  const pick = async (first: string, position: number) => {
    await tabTo(page, browserName, first);
    await page.keyboard.press('Space');
    for (let i = 0; i < position; i++) await page.keyboard.press('ArrowDown');
  };
  const write = async (label: string, text: string) => {
    await tabTo(page, browserName, label);
    await page.keyboard.type(text);
    await page.keyboard.press('Enter');
  };

  await page.goto('./');
  await pick('From scratch', 3);
  await expect(page.getByRole('radio', { name: 'Refresher' })).toBeChecked();
  await activate('Start learning');
  await activate('Start lesson');

  await write('Output', 'small steps');
  // After an answer, focus is already on the next step.
  await expect(button(page, 'Continue')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await pick('It prints Kyoto', 2);
  await activate('Check answer');
  await activate('Continue');
  await pick('The first call moved guest', 0);
  await activate('Check answer');
  await activate('Continue');
  await write('A second copy of title', 'title.clone()');
  await activate('Continue');
  await pick('i32', 2);
  await activate('Check answer');
  await activate('Continue');
  await write('What to loop over', '&steps');
  await activate('Continue');
  await expectHeading(page, 'Lesson complete');
  await activate('Back to home');
  await activate('Practice');
  await expectHeading(page, 'Practice');
});

test('the focused control is always easy to see', async ({
  page,
  browserName,
}) => {
  const look = () =>
    page.evaluate(() => {
      const control = document.activeElement;
      if (!control || control === document.body) return undefined;
      const outlined = [control, control.closest('label')].some(
        (el) => el && getComputedStyle(el).outlineStyle !== 'none',
      );
      // A fixed bar must not cover it.
      // A link can wrap, so look at its first line.
      const [box] = (control.closest('label') ?? control).getClientRects();
      if (!box) return undefined;
      const top = document.elementFromPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      );
      const uncovered =
        control.contains(top) ||
        Boolean(control.closest('label')?.contains(top));
      return { name: control.outerHTML.slice(0, 120), outlined, uncovered };
    });

  await startCourse(page, 'From scratch');
  for (const screen of ['Path', 'Practice', 'Profile', 'Settings', 'Home']) {
    await visit(page, screen);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press(nextControl(browserName));
      if (await look()) {
        // Safari's engine scrolls to a control shortly after focusing it.
        await expect
          .poll(look, { message: screen, timeout: 1000 })
          .toMatchObject({ outlined: true, uncovered: true });
      }
    }
  }
});
