import { expect, type Page } from '@playwright/test';

export const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

export const press = (page: Page, name: string) => button(page, name).click();

export const expectHeading = (page: Page, name: string) =>
  expect(page.getByRole('heading', { level: 1, name })).toBeVisible();

/** Opens a main screen from the navigation bar. */
export const visit = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name })
    .click();

/** The course files that are kept for offline use, without their hashes. */
export const keptCourses = (page: Page) =>
  page.evaluate(async () => {
    const cache = await caches.open('ippo-courses');
    return (await cache.keys())
      .map(({ url }) => url.replace(/^.*\/course-|-.{8}\.js$/g, ''))
      .sort();
  });

export async function choose(
  page: Page,
  name: string,
  action = 'Check answer',
) {
  await page.getByRole('radio', { name }).check();
  await press(page, action);
}

export async function fill(page: Page, label: string, value: string) {
  await page.getByLabel(label, { exact: true }).fill(value);
  await press(page, 'Check answer');
}

/** Finishes the refresher version of the first lesson without mistakes. */
export async function finishRefresher(page: Page) {
  await fill(page, 'Output', 'small steps');
  await press(page, 'Continue');
  await choose(page, 'compile');
  await press(page, 'Continue');
  await choose(page, 'The first call moved guest');
  await press(page, 'Continue');
  await fill(page, 'A second copy of title', 'title.clone()');
  await press(page, 'Continue');
  await choose(page, 'Vec<i32>');
  await press(page, 'Continue');
  await fill(page, 'What to loop over', '&steps');
  await press(page, 'Continue');
  await expectHeading(page, 'Lesson complete');
}

export async function startCourse(
  page: Page,
  mode: string,
  url = './',
  course?: string,
) {
  await page.goto(url);
  if (course) await page.getByRole('radio', { name: course }).check();
  await page.getByRole('radio', { name: mode }).check();
  await press(page, 'Start learning');
}

export async function onboard(page: Page, mode: string, familiar?: string) {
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

export async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

/** Answers the exercises shared by every mode except the first one. */
export async function finishFromSecondCall(
  page: Page,
  extraExercises: boolean,
) {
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

/** Safari's Tab key skips buttons and links unless Option is held. */
export const nextControl = (browserName: string) =>
  browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
