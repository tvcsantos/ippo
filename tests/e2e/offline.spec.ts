import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { courseUrl } from '../../playwright.config.ts';
import {
  expectHeading,
  fill,
  finishRefresher,
  press,
  startCourse,
  visit,
} from '../support/app.ts';

const serviceWorkerReady = (page: Page) =>
  page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

test('works offline after one visit', async ({ page, context }) => {
  await page.goto('./');
  await serviceWorkerReady(page);
  await context.setOffline(true);
  await page.reload();
  await startCourse(page, 'Refresher');
  await press(page, 'Start lesson');
  await finishRefresher(page);
  await page.reload();
  await expectHeading(page, 'Lesson complete');
  const loaded = await page.evaluate(() =>
    document.fonts.check('700 16px "Zen Maru Gothic"'),
  );
  expect(loaded).toBe(true);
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
  await expectHeading(page, 'Ippo docs');
  await page.getByRole('link', { name: 'How Ippo works' }).click();
  await expectHeading(page, 'Architecture');
  await page.reload();
  await expectHeading(page, 'Architecture');

  await page.goto(courseUrl);
  await expect(
    page.getByRole('button', { name: 'Start learning' }),
  ).toBeVisible();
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

  // Serves the build, and can pretend that a new version was released.
  test.beforeEach(async () => {
    version = 1;
    const base = process.env.BASE_PATH ?? '/';
    const types: Record<string, string> = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
    };
    server = createServer((request, response) => {
      const path = (request.url ?? '').slice(base.length) || 'index.html';
      readFile(join('dist-first-lesson', path)).then(
        (body) => {
          const type = types[extname(path)] ?? 'application/octet-stream';
          response.writeHead(200, { 'content-type': type });
          response.end(
            path === 'sw.js' ? `${body.toString()}\n// ${version}` : body,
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
    version = 2;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    });
    const waiting = () =>
      page.evaluate(async () =>
        Boolean((await navigator.serviceWorker.ready).waiting),
      );
    await expect.poll(waiting).toBe(true);

    await fill(page, 'Output', 'small steps');
    await press(page, 'Continue');
    await expectHeading(page, 'What happens when you try to build');
    const marked = page.locator('html[data-mark]');
    await expect(marked).toBeAttached();

    await press(page, 'Leave');
    await expect(marked).not.toBeAttached();
    await expect.poll(waiting).toBe(false);
    await press(page, 'Continue lesson');
    await expectHeading(page, 'What happens when you try to build');
    await press(page, 'Leave');
    await visit(page, 'Path');
    await expect(page.getByText('In progress')).toBeVisible();
  });
});
