import { expect, test, type Page } from '@playwright/test';
import {
  button,
  choose,
  expectHeading,
  expectNoSidewaysScroll,
  fill,
  finishFromSecondCall,
  finishRefresher,
  onboard,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

// The eight user journeys from section 19 of PRD.md.

const chooserOn = (page: Page) =>
  page.getByLabel('Add progress from a backup file');

test('1. a new user completes onboarding', async ({ page }) => {
  await page.goto('./');
  await expect(button(page, 'Start learning')).toBeDisabled();
  await page.getByRole('radio', { name: 'Language transition' }).check();
  await page
    .getByLabel('Which language do you know best?')
    .selectOption('kotlin');
  await page.getByRole('radio', { name: '2 sessions' }).check();
  await press(page, 'Start learning');
  await expect(page.getByText('Language transition')).toBeVisible();
  await expect(page.getByText('0 of 2 sessions done')).toBeVisible();
  await expect(button(page, 'Start lesson')).toBeVisible();
});

test('2. a beginner completes their first lesson', async ({ page }) => {
  await onboard(page, 'From scratch');
  await expectHeading(page, 'Every value has an owner');
  await press(page, 'Continue');
  await choose(page, 'city');
  await press(page, 'Continue');
  await expectHeading(page, 'Assigning can move a value');
  await press(page, 'Continue');
  await fill(page, 'Output', 'small steps');
  await press(page, 'Continue');
  await choose(page, 'compile');
  await press(page, 'Continue');
  await press(page, 'Continue');
  await finishFromSecondCall(page, false);
  await expect(page.getByText('5 of 5 right first time')).toBeVisible();
});

test('3. an experienced developer skips what they know', async ({ page }) => {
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

test('4. a Kotlin developer sees comparisons with Kotlin', async ({ page }) => {
  await onboard(page, 'Language transition', 'kotlin');
  await expect(
    page.getByRole('complementary', { name: 'Compared with Kotlin' }),
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test('5. a user answers incorrectly and reviews the mistake', async ({
  page,
}) => {
  await onboard(page, 'Experienced developer');
  await press(page, 'Continue');
  await fill(page, 'Output', 'small steps');
  await press(page, 'Continue');
  await choose(page, 'It prints Kyoto');
  await expect(page.getByText('Not quite')).toBeVisible();
  // The answer stays hidden until the learner finds it or asks for it.
  await expect(page.getByText('E0382')).toBeHidden();
  await press(page, 'Try again');
  await choose(page, 'compile');
  await expect(page.getByText('E0382')).toBeVisible();
  await press(page, 'Continue');
  await press(page, 'Continue');
  await finishFromSecondCall(page, true);

  await expectHeading(page, 'Lesson complete');
  await expect(page.getByText('5 of 6 right first time')).toBeVisible();
  await expect(page.getByText('75 XP earned')).toBeVisible();
  await press(page, 'Back to home');
  await expect(page.getByText('Daily goal reached')).toBeVisible();

  await visit(page, 'Practice');
  await press(page, 'Review mistakes');
  await choose(page, 'compile');
  await press(page, 'Continue');
  await expectHeading(page, 'Review complete');
  await expect(page.getByText('25 XP earned')).toBeVisible();
  await press(page, 'Back to home');
  await visit(page, 'Practice');
  await expect(page.getByText('No mistakes to put right')).toBeVisible();
});

test('6. a user resumes after restarting the app', async ({
  page: first,
  context,
}) => {
  await onboard(first, 'Experienced developer');
  await press(first, 'Continue');
  await fill(first, 'Output', 'small steps');
  await press(first, 'Continue');
  await choose(first, 'compile');
  await expect(first.getByText('Correct', { exact: true })).toBeVisible();
  await first.close();

  const page = await context.newPage();
  await page.goto('./');
  await press(page, 'Continue lesson');
  // An answered exercise is not asked again.
  await expectHeading(page, 'Function calls move arguments');
  await page.reload();
  await expectHeading(page, 'Function calls move arguments');
  await press(page, 'Continue');
  await finishFromSecondCall(page, true);
  await expect(page.getByText('6 of 6 right first time')).toBeVisible();
});

test('7. a user switches learning mode without losing mastery', async ({
  page,
}) => {
  await onboard(page, 'Refresher');
  await finishRefresher(page);
  await press(page, 'Back to home');
  const level = page.getByRole('progressbar', { name: 'Moves level' });
  await visit(page, 'Profile');
  await expect(level).toHaveAttribute('aria-valuenow', '1');

  await visit(page, 'Settings');
  await page.getByRole('radio', { name: 'From scratch' }).check();
  await visit(page, 'Profile');
  await expect(level).toHaveAttribute('aria-valuenow', '1');
  await visit(page, 'Path');
  await page.getByRole('button', { name: /Completed/ }).click();
  await press(page, 'Practise again');
  await expectHeading(page, 'Every value has an owner');
});

test('8. a user exports and restores their progress', async ({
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
