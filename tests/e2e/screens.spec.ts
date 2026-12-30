import { expect, test, type Page } from '@playwright/test';
import {
  button,
  choose,
  expectHeading,
  fill,
  finishRefresher,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

const root = (page: Page) => page.locator('html');

test('a quiz can skip a lesson the learner already knows', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Experienced developer' }).check();
  await press(page, 'Take the quiz first');
  await choose(page, 'compile', 'Next');
  // The quiz gives no feedback and no help.
  await expect(page.getByText('Correct', { exact: true })).toBeHidden();
  await expect(button(page, 'Show hint')).toBeHidden();
  await choose(page, 'The first call moved guest', 'Next');
  await page.getByLabel('A second copy of title').fill('title.clone()');
  await press(page, 'Next');
  await choose(page, 'Vec<i32>', 'Next');
  await expectHeading(page, 'You already know some of this');
  await press(page, 'Skip what I know');
  await visit(page, 'Path');
  await expect(page.getByText('You know this already')).toBeVisible();
});

test('a quiz without right answers starts at the beginning', async ({
  page,
}) => {
  await startCourse(page, 'Experienced developer');
  await visit(page, 'Path');
  await press(page, 'Take the quiz');
  for (let i = 0; i < 4; i++) {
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
  await page.getByRole('link', { name: 'Languages' }).click();
  await press(page, 'Continue Rust');
  await press(page, 'Start lesson');
  await expect(page.getByText('Not yet reviewed')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Report a problem' }),
  ).toHaveAttribute(
    'href',
    /github\.com\/tvcsantos\/ippo\/issues\/new\?title=Problem\+in\+rust%3A\+moves%2F/,
  );
});

test('two devices combine their progress without duplicates', async ({
  page: phone,
  browser,
}) => {
  const download = async (page: Page) => {
    await visit(page, 'Settings');
    const started = page.waitForEvent('download');
    await press(page, 'Download backup');
    const file = await started;
    expect(file.suggestedFilename()).toMatch(
      /^ippo-backup-\d{4}-\d\d-\d\d\.json$/,
    );
    return file.path();
  };
  await startCourse(phone, 'Refresher');
  await press(phone, 'Start lesson');
  await finishRefresher(phone);
  await press(phone, 'Back to home');
  const first = await download(phone);

  // A new device can start from the backup.
  const context = await browser.newContext();
  const desktop = await context.newPage();
  await desktop.goto(phone.url().split('#')[0] ?? '');
  await desktop.getByText('Used Ippo before?').click();
  const chooser = desktop.getByLabel('Add progress from a backup file');
  await chooser.setInputFiles({
    name: 'photo.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  });
  await expect(desktop.getByText('isn’t an Ippo backup')).toBeVisible();
  await chooser.setInputFiles(first);
  await expect(desktop.getByText('It adds 1 completed session')).toBeVisible();
  await press(desktop, 'Add backup');
  await expect(desktop.getByText('Daily goal reached')).toBeVisible();

  // Both go on separately, then the phone receives the desktop's work.
  await visit(phone, 'Practice');
  await press(phone, 'Practise topic');
  await press(phone, 'Leave');
  await visit(desktop, 'Path');
  await desktop.getByRole('button', { name: /Completed/ }).click();
  await press(desktop, 'Practise again');
  await finishRefresher(desktop);
  await press(desktop, 'Back to home');
  const second = await download(desktop);

  await visit(phone, 'Settings');
  await chooserOn(phone).setInputFiles(second);
  await expect(phone.getByText('You’ll have 2 sessions')).toBeVisible();
  await press(phone, 'Add backup');
  await expect(phone.getByText('Backup added')).toBeVisible();
  await chooserOn(phone).setInputFiles(second);
  await expect(phone.getByText('already has all the progress')).toBeVisible();
  await context.close();
});

const chooserOn = (page: Page) =>
  page.getByLabel('Add progress from a backup file');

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
