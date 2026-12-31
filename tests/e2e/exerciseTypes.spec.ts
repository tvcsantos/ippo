import { expect, test, type Page } from '@playwright/test';
import { samplesUrl } from '../../playwright.config.ts';

const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click();
const expectCorrect = (page: Page) =>
  expect(page.getByText('Correct', { exact: true })).toBeVisible();

const side = (page: Page, name: 'Items' | 'Matches') =>
  page.getByRole('list', { name }).getByRole('button');

/** Opens the sample lesson and skips to an exercise by its prompt. */
async function open(page: Page, prompt: string) {
  await page.goto(samplesUrl);
  await page.getByRole('radio', { name: 'From scratch' }).check();
  await press(page, 'Start learning');
  await press(page, 'Start lesson');
  const heading = page.getByRole('heading', { level: 1 });
  while (!(await heading.innerText()).startsWith(prompt)) {
    const before = await heading.innerText();
    await skip(page);
    await expect(heading).not.toHaveText(before);
  }
}

/** Answers wrongly if needed, then asks for the answer and moves on. */
async function skip(page: Page) {
  const option = page.getByRole('radio').or(page.getByRole('checkbox'));
  if (await option.first().isVisible()) await option.nth(1).check();
  for (const left of await side(page, 'Items').all()) {
    await left.click();
    await side(page, 'Matches')
      .and(page.locator(':not([data-paired])'))
      .first()
      .click();
  }
  await press(page, 'Check answer');
  await press(page, 'Show answer');
  await press(page, 'Continue');
}

test('match pairs by tapping', async ({ page }) => {
  await open(page, 'Match each line');
  const pair = async (left: string, right: string) => {
    await side(page, 'Items').filter({ hasText: left }).click();
    await side(page, 'Matches').filter({ hasText: right }).click();
  };
  const check = page.getByRole('button', { name: 'Check answer' });

  await pair('let b = a;', 'Copies');
  await pair('a.clone()', 'Moves');
  await expect(check).toBeDisabled();
  // Either side can be chosen first.
  await side(page, 'Matches').filter({ hasText: 'Borrows' }).click();
  await side(page, 'Items').filter({ hasText: '&a' }).click();
  await check.click();
  await expect(page.getByText('1 of 3 pairs are right')).toBeVisible();

  // Choosing a new match replaces the old pairs.
  await press(page, 'Try again');
  await pair('let b = a;', 'Moves');
  await expect(check).toBeDisabled();
  await pair('a.clone()', 'Copies');
  await check.click();
  await expectCorrect(page);
});

test('match pairs with the keyboard', async ({ page }) => {
  await open(page, 'Match each line');
  const item = side(page, 'Items').filter({ hasText: 'let b = a;' });
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(item).toHaveAttribute('aria-pressed', 'true');
  await side(page, 'Matches').filter({ hasText: 'Moves' }).focus();
  await page.keyboard.press('Space');
  await expect(item).toHaveAccessibleName(/paired with Moves/);

  // Choosing a paired item again takes the pair apart.
  await item.focus();
  await page.keyboard.press('Enter');
  await expect(item).not.toHaveAccessibleName(/paired with/);
});

const order = (page: Page) =>
  page.getByRole('list', { name: 'Code blocks' }).getByRole('listitem');

async function expectOrder(page: Page, starts: string[]) {
  await expect(order(page)).toContainText(starts);
}

test('reorder code with buttons', async ({ page }) => {
  await open(page, 'Put these lines in order');
  await expectOrder(page, ['println!', 'let third', 'let second', 'let first']);
  const up = (row: number) =>
    order(page).nth(row).getByRole('button', { name: 'Move up' });

  await press(page, 'Check answer');
  await expect(page.getByText('Not quite')).toBeVisible();
  await press(page, 'Try again');

  // The keyboard stays with the block as it moves.
  await up(3).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
  await expect(up(0)).toBeFocused();
  await expectOrder(page, ['let first', 'println!', 'let third', 'let second']);
  await expect(page.getByText('Moved to position 1 of 4')).toBeAttached();

  await up(3).click();
  await up(2).click();
  await up(3).click();
  await expectOrder(page, ['let first', 'let second', 'let third', 'println!']);
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('reorder code by dragging', async ({ page }, { project }) => {
  await open(page, 'Put these lines in order');
  const drag = async (from: number, to: number) => {
    const handle = await order(page)
      .nth(from)
      .locator('[data-drag-handle]')
      .boundingBox();
    const target = await order(page).nth(to).boundingBox();
    if (!handle || !target) throw new Error('Nothing to drag');
    const x = handle.x + handle.width / 2;
    const startY = handle.y + handle.height / 2;
    const endY = target.y + target.height / 2 + (to > from ? 4 : -4);
    if (project.name === 'phone') {
      const touch = await page.context().newCDPSession(page);
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) =>
        touch.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
        });
      await send('touchStart', startY);
      for (let i = 1; i <= 8; i++) {
        await send('touchMove', startY + ((endY - startY) * i) / 8);
      }
      await send('touchEnd', endY);
    } else {
      await page.mouse.move(x, startY);
      await page.mouse.down();
      await page.mouse.move(x, endY, { steps: 8 });
      await page.mouse.up();
    }
  };

  await drag(0, 3);
  await expectOrder(page, ['let third', 'let second', 'let first', 'println!']);
  await drag(2, 0);
  await expectOrder(page, ['let first', 'let third', 'let second', 'println!']);
  await drag(1, 2);
  await expectOrder(page, ['let first', 'let second', 'let third', 'println!']);
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('a dragged line lands where it was released', async ({ page }) => {
  await open(page, 'Put these lines in order');
  // A slow device can release before the last movement was rendered.
  await order(page)
    .nth(0)
    .locator('[data-drag-handle]')
    .evaluate(async (handle) => {
      handle.setPointerCapture = () => undefined;
      const rows = handle.closest('ol')?.children ?? [];
      const last = rows[rows.length - 1]?.getBoundingClientRect();
      if (!last) throw new Error('Nothing to drag');
      const startY = handle.getBoundingClientRect().y;
      const endY = last.y + last.height;
      const fire = (type: string, clientY: number) =>
        handle.dispatchEvent(
          new PointerEvent(type, { bubbles: true, clientY, pointerId: 1 }),
        );
      const rendered = () => new Promise((resolve) => setTimeout(resolve, 100));
      fire('pointerdown', startY);
      await rendered();
      fire('pointermove', (startY + endY) / 2);
      await rendered();
      fire('pointermove', endY);
      fire('pointerup', endY);
    });
  await expectOrder(page, ['let third', 'let second', 'let first', 'println!']);
});

test('multiple answer', async ({ page }) => {
  await open(page, 'Which of these types');
  await page.getByRole('checkbox', { name: 'i32' }).check();
  await press(page, 'Check answer');
  await expect(page.getByText('something is missing')).toBeVisible();
  await press(page, 'Try again');
  await page.getByRole('checkbox', { name: 'bool' }).check();
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('true or false', async ({ page }) => {
  await open(page, 'After calling');
  await page.getByRole('radio', { name: 'False' }).check();
  await press(page, 'Check answer');
  await expect(page.getByText('Think about whether')).toBeVisible();
  await press(page, 'Try again');
  await page.getByRole('radio', { name: 'True' }).check();
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('order items with the keyboard', async ({ page }) => {
  await open(page, 'Put these steps in order');
  const rows = page
    .getByRole('list', { name: 'Your order' })
    .getByRole('listitem');
  await expect(rows).toContainText(['Wait three', 'Pour', 'Warm', 'Boil']);
  await press(page, 'Check answer');
  await expect(page.getByText('Nothing is in the right place')).toBeVisible();
  await press(page, 'Try again');

  const down = (row: number) =>
    rows.nth(row).getByRole('button', { name: 'Move down' });
  await down(0).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Enter');
  await expect(down(3)).toBeFocused();
  await down(0).focus();
  for (let i = 0; i < 2; i++) await page.keyboard.press('Enter');
  // Warming the cup first is right too.
  await expect(rows).toContainText(['Warm', 'Boil', 'Pour', 'Wait three']);
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('fill in words and numbers', async ({ page }) => {
  await open(page, 'One pot fills');
  const blank = (name: string) => page.getByLabel(name, { exact: true });
  const check = page.getByRole('button', { name: 'Check answer' });
  await expect(blank('Cups from two pots')).toHaveAttribute(
    'inputmode',
    'decimal',
  );
  await expect(blank('Drink')).toHaveAttribute('inputmode', 'text');

  await blank('Cups from two pots').fill('4');
  await blank('Cups from one pot').fill('2,5');
  await expect(check).toBeDisabled();
  await blank('Drink').fill('Tea');
  // Enter checks the answer, like the button.
  await blank('Drink').press('Enter');
  await expect(page.getByText('look at each number')).toBeVisible();
  await press(page, 'Try again');
  await blank('Cups from two pots').fill('5');
  await press(page, 'Check answer');
  await expectCorrect(page);
});

test('a drawing has a description and follows the theme', async ({ page }) => {
  await open(page, 'After calling');
  const drawing = page.getByRole('img', { name: 'Two separate cups of tea.' });
  await expect(drawing).toBeVisible();
  await expect(page.getByText('A cup and its clone.')).toBeVisible();

  const accent = drawing.locator('path').nth(1);
  const colour = () => accent.evaluate((path) => getComputedStyle(path).stroke);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(colour).toBe('rgb(45, 75, 150)');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(colour).toBe('rgb(166, 188, 245)');
});
