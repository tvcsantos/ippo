import { expect, test, type Page } from '@playwright/test';
import { courseUrl, samplesUrl } from '../../playwright.config.ts';
import {
  expectHeading,
  keptCourses,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

const html = (page: Page) => page.locator('html');
const language = (page: Page, label: string) =>
  page.getByRole('combobox', { name: label });

async function startInPortuguese(page: Page, course?: string) {
  await page.goto(course ? courseUrl : samplesUrl);
  if (course) await page.getByRole('radio', { name: course }).check();
  await page.getByRole('radio', { name: 'Do zero' }).check();
  await press(page, 'Começar a aprender');
}

test.describe('with a browser in Portuguese', () => {
  test.use({ locale: 'pt-PT' });

  test('everything is in Portuguese from the first visit', async ({ page }) => {
    await page.goto(courseUrl);
    await expect(html(page)).toHaveAttribute('lang', 'pt-PT');
    await expect(language(page, 'Idioma')).toHaveValue('pt-PT');
    await startInPortuguese(page, 'Noções básicas de IA');
    await expectHeading(page, 'Noções básicas de IA');
    await press(page, 'Começar lição');
    await expectHeading(page, 'Duas formas de ensinar um computador');
    await expect(page.getByText('Por agora, em inglês')).toBeHidden();
  });

  test('code and terms stay in English', async ({ page }) => {
    await startInPortuguese(page, 'Rust');
    await press(page, 'Começar lição');
    await expectHeading(page, 'Dá um nome a um valor');
    await expect(page.getByText('let city = "Kyoto";')).toBeVisible();
  });

  test('the words in drawings are translated', async ({ page }) => {
    await startInPortuguese(page, 'Noções básicas de eletricidade');
    await press(page, 'Começar lição');
    const drawing = page.getByRole('img', { name: 'Uma pilha e uma lâmpada' });
    await expect(drawing).toContainText('Pilha');
    await expect(drawing).not.toContainText('Battery');
  });

  test('a lesson without a translation is marked as English', async ({
    page,
  }) => {
    // The course with samples is never translated.
    await startInPortuguese(page);
    await expect(page.getByText('Por agora, em inglês')).toBeVisible();
    await press(page, 'Começar lição');
    await expect(
      page.getByRole('heading', { level: 1 }).locator('[lang="en"]'),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Comunicar um problema' }),
    ).toHaveAttribute('href', /where=rust%2C\+exercise-types%2F[\w-]+$/);
  });

  test('works offline after one visit', async ({ page, context }) => {
    await page.goto(courseUrl);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await startInPortuguese(page, 'Noções básicas de IA');
    await expect
      .poll(() => keptCourses(page))
      .toEqual(['ai-assets', 'ai-pt-PT']);
    await context.setOffline(true);
    await page.reload();
    await press(page, 'Começar lição');
    await expectHeading(page, 'Duas formas de ensinar um computador');
  });
});

test('the language can change in the middle of a course', async ({ page }) => {
  await startCourse(page, 'From scratch', courseUrl, 'AI basics');
  await press(page, 'Start lesson');
  await press(page, 'Continue');
  await press(page, 'Leave');
  await visit(page, 'Settings');
  await language(page, 'Language').selectOption('Português (Portugal)');
  await expectHeading(page, 'Definições');
  await expect(html(page)).toHaveAttribute('lang', 'pt-PT');

  await page.reload();
  await expectHeading(page, 'Definições');
  await page.getByRole('link', { name: 'Início' }).click();
  await press(page, 'Continuar lição');
  await expectHeading(page, 'Liga cada programa à origem');

  await press(page, 'Sair');
  await page.getByRole('link', { name: 'Definições' }).click();
  await language(page, 'Idioma').selectOption('English');
  await expectHeading(page, 'Settings');
});

test('a language that cannot load leaves the app usable', async ({ page }) => {
  await startCourse(page, 'From scratch', courseUrl, 'AI basics');
  await visit(page, 'Settings');
  await page.route('**/pt-PT-*', (route) => route.abort());
  await language(page, 'Language').selectOption('Português (Portugal)');
  await expect(
    page.getByText('couldn’t load Português (Portugal)'),
  ).toBeVisible();
  await expectHeading(page, 'Settings');
});
