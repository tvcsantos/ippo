import { expect, test, type Page } from '@playwright/test';
import {
  button,
  expectHeading,
  fill,
  finishRefresher,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

const root = (page: Page) => page.locator('html');

test('a quiz without right answers ends early and starts at the beginning', async ({
  page,
}) => {
  await startCourse(page, 'Experienced developer');
  await visit(page, 'Path');
  await press(page, 'Take the quiz');
  // The fourth question builds on the three before it.
  for (let i = 0; i < 3; i++) {
    const heading = page.getByRole('heading', { level: 1 });
    const before = await heading.innerText();
    await press(page, 'I don’t know');
    await expect(heading).not.toHaveText(before);
  }
  await press(page, 'Go to the first lesson');
  await expect(button(page, 'Start lesson')).toBeVisible();
});

test('setup can be skipped', async ({ page }) => {
  await page.goto('./');
  await press(page, 'Skip and start from scratch');
  await press(page, 'Start lesson');
  await expectHeading(page, 'Every value has an owner');
});

test('finished work appears in practice, the path and the profile', async ({
  page,
}) => {
  await startCourse(page, 'Refresher');
  await visit(page, 'Practice');
  await expect(page.getByText('Finish your first lesson')).toBeVisible();
  await visit(page, 'Home');
  await press(page, 'Start lesson');
  await finishRefresher(page);
  await press(page, 'Back to home');
  await expect(page.getByText('You’re up to date')).toBeVisible();
  await expect(page.getByText('1-day streak')).toBeVisible();

  await visit(page, 'Path');
  await expect(page.getByRole('button', { name: /Completed/ })).toBeVisible();

  await visit(page, 'Profile');
  await expect(page.getByText('100%')).toBeVisible();
  await expect(page.getByText('Active on 1 day out of 28')).toBeVisible();

  await visit(page, 'Practice');
  await press(page, 'Practise topic');
  await expect(button(page, 'Check answer')).toBeVisible();
});

test('settings apply at once and survive a reload', async ({ page }) => {
  await startCourse(page, 'From scratch');
  await visit(page, 'Settings');
  await page.getByRole('radio', { name: 'Refresher' }).check();
  await page.getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('radio', { name: 'Large' }).check();
  await page.getByRole('radio', { name: 'Hide' }).check();
  await page.getByRole('radio', { name: '2 sessions' }).check();
  await page.reload();
  await expect(root(page)).toHaveCSS('background-color', 'rgb(18, 22, 28)');
  await expect(root(page)).toHaveCSS('font-size', '19px');
  await visit(page, 'Home');
  await expect(page.getByText('0 of 2 sessions done')).toBeVisible();
  await expect(page.getByText('XP')).toBeHidden();
  await expect(page.getByText('Refresher')).toBeVisible();
});

test('no screen scrolls sideways, even with large text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await startCourse(page, 'Language transition');
  await visit(page, 'Settings');
  await page.getByRole('radio', { name: 'Large' }).check();
  for (const name of ['Home', 'Path', 'Practice', 'Profile', 'Settings']) {
    await visit(page, name);
    await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, name).toBe(0);
  }
});

test('the catalogue and problem reports lead to the right places', async ({
  page,
}) => {
  await startCourse(page, 'Refresher');
  await page.getByRole('link', { name: 'Courses' }).click();
  await press(page, 'Continue Rust');
  await press(page, 'Start lesson');
  await expect(page.getByText('Not yet reviewed')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Report a problem' }),
  ).toHaveAttribute(
    'href',
    /github\.com\/tvcsantos\/ippo\/issues\/new\?template=lesson-mistake\.yml&.*where=rust%2C\+moves%2F/,
  );
});

test('progress that could not be saved is saved on a retry', async ({
  page,
}) => {
  await startCourse(page, 'Refresher');
  await press(page, 'Start lesson');
  await page.evaluate(() => {
    const { prototype } = IDBDatabase;
    const original = Object.getOwnPropertyDescriptor(prototype, 'transaction');
    prototype.transaction = () => {
      throw new DOMException('Full', 'QuotaExceededError');
    };
    Object.assign(window, {
      repair: () => {
        if (original) Object.defineProperty(prototype, 'transaction', original);
      },
    });
  });
  await fill(page, 'Output', 'small steps');
  await expect(page.getByText('couldn’t be saved')).toBeVisible();
  await page.evaluate(() => {
    (window as unknown as { repair: () => void }).repair();
  });
  await press(page, 'Try again');
  await expect(page.getByText('couldn’t be saved')).toBeHidden();
  await page.reload();
  await expectHeading(page, 'What happens when you try to build');
});
