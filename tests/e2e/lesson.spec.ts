import { expect, test } from '@playwright/test';
import {
  button,
  expectHeading as heading,
  expectNoSidewaysScroll,
  nextControl,
  onboard,
  press,
} from '../support/app.ts';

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
  browserName,
}) => {
  await onboard(page, 'Refresher');
  await page.getByLabel('Output').focus();
  await page.keyboard.type('wrong');
  await page.keyboard.press('Enter');
  await expect(button(page, 'Try again')).toBeFocused();
  await page.keyboard.press(nextControl(browserName));
  await page.keyboard.press('Enter');
  await expect(page.getByText('Here’s the answer')).toBeVisible();
  await expect(button(page, 'Continue')).toBeFocused();
  await page.keyboard.press('Enter');
  await heading(page, 'What happens when you try to build');
});
