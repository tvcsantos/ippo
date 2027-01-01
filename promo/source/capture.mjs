/* global console, document, process, scrollTo, URL */
// Takes the screenshots in images/ from a running copy of the app:
// node promo/source/capture.mjs http://localhost:4173/
import { chromium } from '@playwright/test';

const address = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch();

/** Opens the app as a new learner, with helpers for the steps below. */
async function open(width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 3,
    colorScheme: 'light',
    locale: 'en-GB',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  await page.clock.install({ time: new Date('2026-12-07T09:00:00') });
  await page.goto(address);
  const path = (name) =>
    new URL(`images/${name}.png`, import.meta.url).pathname;
  return {
    page,
    path,
    press: (name) => page.getByRole('button', { name, exact: true }).click(),
    pick: (name) => page.getByRole('radio', { name }).check(),
    move: (name) => page.getByRole('button', { name }).click(),
    fill: (label, value) => page.getByLabel(label, { exact: true }).fill(value),
    async shot(name) {
      await page.mouse.move(0, 0);
      await page.evaluate(() => {
        document.activeElement?.blur();
        scrollTo(0, 0);
      });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path(name) });
    },
  };
}

/** The whole Variables lesson on a phone, then its review four days later. */
async function lesson() {
  const { page, path, press, pick, move, fill, shot } = await open(390, 800);
  await pick(/^Rust/);
  await pick('From scratch');
  await press('Start learning');
  await press('Start lesson');
  await shot('explain');
  await press('Continue');
  await shot('predict');
  await fill('Output', '2 x cat');
  await shot('predict-typed');
  await press('Check answer');
  await shot('predict-right');
  await press('Continue');
  await shot('fill');
  await fill('Keyword before drink', 'let');
  await shot('fill-typed');
  await press('Check answer');
  await shot('fill-right');
  await press('Continue');
  await shot('why');
  await pick(/needs quotation/);
  await press('Check answer');
  await press('Try again');
  await pick(/no variable called/);
  await press('Check answer');
  await press('Continue');
  await shot('shadowing');
  await press('Continue');
  await shot('shadow-result');
  await fill('Output', '7');
  await press('Check answer');
  await press('Continue');
  await shot('order0');
  await move(/^Move up: let price/);
  await shot('order1');
  await move(/^Move up: let price/);
  await shot('order2');
  await move(/^Move up: let total/);
  await shot('order3');
  await press('Check answer');
  await shot('order-right');
  await press('Continue');
  await page.getByRole('heading', { name: 'Lesson complete' }).waitFor();
  await shot('complete');
  await press('Back to home');

  await page.clock.setSystemTime(new Date('2026-12-11T09:00:00'));
  await page.reload();
  const review = page.getByRole('heading', { name: 'Time to review' });
  await review.waitFor();
  await review
    .locator('xpath=ancestor::*[contains(@class, "card")][1]')
    .screenshot({ path: path('card') });
  await page.emulateMedia({ colorScheme: 'dark' });
  await shot('home-dark');
}

/** One wrong answer, wider so that it can fill most of the picture. */
async function mistake() {
  const { press, pick, fill, shot } = await open(560, 900);
  await pick(/^Rust/);
  await pick('From scratch');
  await press('Start learning');
  await press('Start lesson');
  await press('Continue');
  await fill('Output', '2 x cat');
  await press('Check answer');
  await press('Continue');
  await fill('Keyword before drink', 'let');
  await press('Check answer');
  await press('Continue');
  await shot('mistake-0');
  await pick(/needs quotation/);
  await shot('mistake-1');
  await press('Check answer');
  await shot('mistake-2');
  await press('Try again');
  await shot('mistake-3');
  await pick(/no variable called/);
  await shot('mistake-4');
  await press('Check answer');
  await shot('mistake-5');
}

await Promise.all([lesson(), mistake()]);
await browser.close();
console.log('Updated promo/source/images');
