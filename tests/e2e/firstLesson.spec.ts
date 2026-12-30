import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const press = (page: Page, name: string) => button(page, name).click();
const heading = (page: Page, name: string) =>
  expect(page.getByRole('heading', { level: 1, name })).toBeVisible();

async function onboard(page: Page, mode: string, familiar?: string) {
  await page.goto('./');
  await page.getByRole('radio', { name: mode }).check();
  if (familiar) {
    await page
      .getByLabel('Which language do you know best?')
      .selectOption(familiar);
  }
  await press(page, 'Start learning');
  await press(page, 'Start lesson');
}

async function choose(page: Page, name: string) {
  await page.getByRole('radio', { name }).check();
  await press(page, 'Check answer');
}

async function fill(page: Page, label: string, value: string) {
  await page.getByLabel(label, { exact: true }).fill(value);
  await press(page, 'Check answer');
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

/** Answers the exercises shared by every mode except the first one. */
async function finishFromSecondCall(page: Page, extraExercises: boolean) {
  await choose(page, 'The first call moved guest');
  await press(page, 'Continue');
  if (await page.getByRole('heading', { name: /Clone|Keeping/ }).isVisible()) {
    await press(page, 'Continue');
  }
  await fill(page, 'A second copy of title', 'title.clone()');
  await press(page, 'Continue');
  if (extraExercises) {
    await choose(page, 'Vec<i32>');
    await press(page, 'Continue');
    await fill(page, 'What to loop over', '&steps');
    await press(page, 'Continue');
  }
}

test('learn, resume after a reload, then review a mistake', async ({
  page,
}) => {
  await onboard(page, 'Experienced developer');
  await heading(page, 'Assignment moves ownership');
  await press(page, 'Continue');
  await fill(page, 'Output', 'small steps');
  await press(page, 'Continue');

  await choose(page, 'It prints Kyoto');
  await expect(page.getByText('Not quite')).toBeVisible();
  await expect(page.getByText('E0382')).toBeHidden();

  await page.reload();
  await heading(page, 'What happens when you try to build');
  await choose(page, 'compile');
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  await expect(page.getByText('E0382')).toBeVisible();

  // An answered exercise is not asked again.
  await page.reload();
  await heading(page, 'Function calls move arguments');
  await press(page, 'Leave');
  await press(page, 'Continue lesson');
  await heading(page, 'Function calls move arguments');
  await press(page, 'Continue');
  await finishFromSecondCall(page, true);

  await heading(page, 'Lesson complete');
  await expect(page.getByText('5 of 6 right first time')).toBeVisible();
  await expect(page.getByText('75 XP earned')).toBeVisible();
  await press(page, 'Back to home');
  await expect(page.getByText('Daily goal reached')).toBeVisible();

  await press(page, 'Review mistakes');
  await choose(page, 'compile');
  await press(page, 'Continue');
  await heading(page, 'Review complete');
  await expect(page.getByText('25 XP earned')).toBeVisible();
  await press(page, 'Back to home');
  await expect(button(page, 'Review mistakes')).toBeHidden();
  await expect(button(page, 'Practise again')).toBeVisible();
});

test('from scratch starts with the basics', async ({ page }) => {
  await onboard(page, 'From scratch');
  await heading(page, 'Every value has an owner');
  await press(page, 'Continue');
  await choose(page, 'city');
  await press(page, 'Continue');
  await heading(page, 'Assigning can move a value');
  await press(page, 'Continue');
  await fill(page, 'Output', 'small steps');
  await press(page, 'Continue');
  await choose(page, 'compile');
  await press(page, 'Continue');
  await press(page, 'Continue');
  await finishFromSecondCall(page, false);
  await expect(page.getByText('5 of 5 right first time')).toBeVisible();
});

test('language transition compares with Kotlin', async ({ page }) => {
  await onboard(page, 'Language transition', 'kotlin');
  await expect(
    page.getByRole('complementary', { name: 'Compared with Kotlin' }),
  ).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test('language transition works without comparisons', async ({ page }) => {
  await onboard(page, 'Language transition', 'go');
  await heading(page, 'Assignment moves ownership');
  await expect(page.getByRole('complementary')).toBeHidden();
});

test('refresher starts with exercises and explains on request', async ({
  page,
}) => {
  await onboard(page, 'Refresher');
  await heading(page, 'What does this program print?');
  await press(page, 'Remind me');
  await expect(page.getByText('Assignment moves ownership')).toBeVisible();
  await expectNoSidewaysScroll(page);
});

test('an exercise can be answered with the keyboard alone', async ({
  page,
}) => {
  await onboard(page, 'Refresher');
  await page.getByLabel('Output').focus();
  await page.keyboard.type('wrong');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Try again')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Here’s the answer')).toBeVisible();
  await expect(button(page, 'Continue')).toBeFocused();
  await page.keyboard.press('Enter');
  await heading(page, 'What happens when you try to build');
});
