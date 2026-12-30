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

export async function startCourse(page: Page, mode: string, url = './') {
  await page.goto(url);
  await page.getByRole('radio', { name: mode }).check();
  await press(page, 'Start learning');
}
