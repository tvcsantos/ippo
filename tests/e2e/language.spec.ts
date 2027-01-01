import { expect, test, type Page } from '@playwright/test';
import { courseUrl } from '../../playwright.config.ts';
import { expectHeading, press, startCourse, visit } from '../support/app.ts';

const html = (page: Page) => page.locator('html');
const language = (page: Page, label: string) =>
  page.getByRole('combobox', { name: label });

async function startInPortuguese(page: Page, course: string) {
  await page.goto(courseUrl);
  await page.getByRole('radio', { name: course }).check();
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

  test('a lesson without a translation is marked as English', async ({
    page,
  }) => {
    await page.goto(courseUrl);
    const rust = page.locator('label', { hasText: 'Rust' });
    await expect(rust).toContainText('Por agora, as lições estão em inglês.');
    await startInPortuguese(page, 'Rust');
    await expect(page.getByText('Por agora, em inglês')).toBeVisible();
    await press(page, 'Começar lição');
    await expect(
      page.getByRole('heading', { level: 1 }).locator('[lang="en"]'),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Comunicar um problema' }),
    ).toHaveAttribute('href', /where=rust%2C\+variables%2F[\w-]+$/);
  });

  test('works offline after one visit', async ({ page, context }) => {
    await page.goto(courseUrl);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // Ippo keeps the language right after showing it.
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const cache = await caches.open('ippo-translations');
          return (await cache.keys()).length;
        }),
      )
      .toBe(2);
    await context.setOffline(true);
    await page.reload();
    await startInPortuguese(page, 'Noções básicas de IA');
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
  await page.route('**/translation-*', (route) => route.abort());
  await language(page, 'Language').selectOption('Português (Portugal)');
  await expect(
    page.getByText('couldn’t load Português (Portugal)'),
  ).toBeVisible();
  await expectHeading(page, 'Settings');
});
