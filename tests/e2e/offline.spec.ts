import { readdir, readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { courseUrl } from '../../playwright.config.ts';
import {
  expectHeading,
  fill,
  finishRefresher,
  keptCourses,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

const serviceWorkerReady = (page: Page) =>
  page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

test('works offline after one visit', async ({ page, context }) => {
  await startCourse(page, 'Refresher');
  await serviceWorkerReady(page);
  await expect.poll(() => keptCourses(page)).toHaveLength(2);
  await context.setOffline(true);
  await page.reload();
  await press(page, 'Start lesson');
  await finishRefresher(page);
  await page.reload();
  await expectHeading(page, 'Lesson complete');
  const loaded = await page.evaluate(() =>
    document.fonts.check('700 16px "Zen Maru Gothic"'),
  );
  expect(loaded).toBe(true);
});

async function startAnother(page: Page, course: string) {
  await page.getByRole('link', { name: 'Courses' }).click();
  await page
    .getByRole('heading', { name: course })
    .locator('..')
    .getByRole('button')
    .click();
  await page.getByRole('radio', { name: 'From scratch' }).check();
  await press(page, 'Start learning');
}

test('downloads only the courses that were started', async ({
  page,
  context,
}) => {
  await startCourse(page, 'From scratch', courseUrl, 'AI basics');
  await serviceWorkerReady(page);
  await expect.poll(() => keptCourses(page)).toEqual(['ai-assets', 'ai-en']);
  await page.reload();
  await expectHeading(page, 'AI basics');

  // The catalogue works offline, but a new course needs a connection.
  await context.setOffline(true);
  await page.reload();
  await startAnother(page, 'Electricity basics');
  await expect(
    page.getByText('Electricity basics couldn’t be downloaded'),
  ).toBeVisible();
  await context.setOffline(false);
  await press(page, 'Reload');
  await expect(
    page.getByRole('button', { name: 'Start lesson' }),
  ).toBeVisible();
  await expect
    .poll(() => keptCourses(page))
    .toEqual(['ai-assets', 'ai-en', 'electricity-assets', 'electricity-en']);
});

test('the developer guide opens next to the app', async ({ page }) => {
  await page.goto(courseUrl);
  await serviceWorkerReady(page);
  // From now on, the app's service worker sees every request.
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null),
    )
    .toBe(true);

  await page.goto(`${courseUrl}docs/`);
  await expectHeading(page, 'Ippo');
  await page.getByRole('link', { name: 'How Ippo works' }).click();
  await expectHeading(page, 'Architecture');
  await page.reload();
  await expectHeading(page, 'Architecture');

  await page.goto(courseUrl);
  await expect(
    page.getByRole('button', { name: 'Start learning' }),
  ).toBeVisible();
});

test('the developer guide can switch between light and dark', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${courseUrl}docs/architecture/overview.html`);
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await background();

  // Small screens keep the switch in a menu, which needs the page's script.
  const menu = page
    .getByRole('banner')
    .getByRole('button', { name: 'Menu', exact: true });
  const toggle = page.getByRole('switch', { name: 'Appearance' });
  await expect(async () => {
    if (!(await toggle.isVisible())) await menu.click({ timeout: 1000 });
    await expect(toggle).toBeVisible({ timeout: 1000 });
  }).toPass();
  await toggle.click();
  await expect.poll(background).not.toBe(light);
  await toggle.click();
  await expect.poll(background).toBe(light);
});

test('can be installed', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const address = new URL(href ?? '', page.url());
  const manifest = (await (await request.get(address.href)).json()) as {
    start_url: string;
    display: string;
    icons: { src: string }[];
  };
  expect(manifest.display).toBe('standalone');
  expect(new URL(manifest.start_url, address).href).toBe(
    page.url().split('#')[0],
  );
  for (const { src } of manifest.icons) {
    const icon = await request.get(new URL(src, address).href);
    expect(icon.headers()['content-type']).toBe('image/png');
  }
});

test.describe('updates', () => {
  let server: Server;
  let url: string;
  let version: number;
  /** Files that get a new name in the next version. */
  let scripts: string[];

  const renamed = (name: string) =>
    version > 1 ? name.replace(/.{8}\.js$/, `version${version}.js`) : name;
  /** Gives every script a new address, as a release with changes does. */
  const release = (text: string) =>
    version > 1
      ? scripts
          .reduce((all, name) => all.replaceAll(name, renamed(name)), text)
          .replaceAll('revision:"', `revision:"${version}`)
      : text;
  const releaseNext = async (page: Page) => {
    version += 1;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    });
    await expect.poll(() => isWaiting(page)).toBe(true);
  };
  const isWaiting = (page: Page) =>
    page.evaluate(async () =>
      Boolean((await navigator.serviceWorker.ready).waiting),
    );
  const runs = (page: Page, text: string) =>
    expect(page.locator(`script[src*="${text}"]`)).toBeAttached();

  // Serves the build, and can pretend that a new version was released.
  test.beforeEach(async () => {
    version = 1;
    scripts = (await readdir('dist-first-lesson/assets')).filter((name) =>
      name.endsWith('.js'),
    );
    const base = process.env.BASE_PATH ?? '/';
    const types: Record<string, string> = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
    };
    server = createServer((request, response) => {
      const wanted = (request.url ?? '').slice(base.length) || 'index.html';
      const original = scripts.find((name) => wanted.endsWith(renamed(name)));
      const path = original ? join('assets', original) : wanted;
      readFile(join('dist-first-lesson', path)).then(
        (body) => {
          const type = types[extname(path)] ?? 'application/octet-stream';
          response.writeHead(200, { 'content-type': type });
          response.end(
            ['.html', '.js'].includes(extname(path))
              ? release(body.toString())
              : body,
          );
        },
        () => response.writeHead(404).end(),
      );
    });
    await new Promise<void>((resolve) => server.listen(0, resolve));
    url = `http://localhost:${(server.address() as AddressInfo).port}${base}`;
  });
  test.afterEach(() => {
    server.closeAllConnections();
    server.close();
  });

  test('wait until the learner leaves the lesson', async ({ page }) => {
    await startCourse(page, 'Refresher', url);
    await serviceWorkerReady(page);
    await page.reload();
    await press(page, 'Start lesson');

    // A reload would clear this mark.
    await page.evaluate(() => {
      document.documentElement.dataset.mark = 'same page';
    });
    await releaseNext(page);

    await fill(page, 'Output', 'small steps');
    await press(page, 'Continue');
    await expectHeading(page, 'What happens when you try to build');
    const marked = page.locator('html[data-mark]');
    await expect(marked).toBeAttached();

    await press(page, 'Leave');
    await expect(marked).not.toBeAttached();
    await expect.poll(() => isWaiting(page)).toBe(false);
    await press(page, 'Continue lesson');
    await expectHeading(page, 'What happens when you try to build');
    await press(page, 'Leave');
    await visit(page, 'Path');
    await expect(page.getByText('In progress')).toBeVisible();
  });

  test('replace the files of a started course', async ({ page }) => {
    await startCourse(page, 'Refresher', url);
    await serviceWorkerReady(page);
    await expect.poll(() => keptCourses(page)).toHaveLength(2);
    await page.reload();
    await releaseNext(page);

    await visit(page, 'Path');
    await runs(page, 'version2');
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const cache = await caches.open('ippo-courses');
          return (await cache.keys()).map(({ url }) => url.slice(-11));
        }),
      )
      .toEqual(['version2.js', 'version2.js']);
  });
});
