import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { baseLocale, locales } from '../../src/domain/content/locales.ts';

const guide = join('dist', 'docs', '/');

/** Enough for a first visit in about 2 seconds on slow 4G. */
const limitInKilobytes = 350;
/** Comes on top, for learners who read another language. */
const translationLimitInKilobytes = 150;

test('the whole app stays small enough for a slow phone', async () => {
  test.skip(test.info().project.name !== 'phone', 'The files are the same');
  // Everything is downloaded on the first visit, to work offline, except for
  // the developer guide.
  const files = await readdir('dist', { recursive: true, withFileTypes: true });
  const sizes = await Promise.all(
    files
      .filter((file) => file.isFile())
      .filter((file) => !join(file.parentPath, file.name).startsWith(guide))
      .map(async (file) => {
        const body = await readFile(join(file.parentPath, file.name));
        return {
          locale: /^translation-([a-z]+(?:-[A-Z]+)?)-/.exec(file.name)?.[1],
          // Fonts and images are already compressed.
          size: ['.woff2', '.png'].includes(extname(file.name))
            ? body.length
            : gzipSync(body).length,
        };
      }),
  );
  const total = (locale: string | undefined) =>
    sizes
      .filter((file) => file.locale === locale)
      .reduce((sum, { size }) => sum + size, 0) / 1000;

  expect(total(undefined)).toBeGreaterThan(100);
  expect(total(undefined)).toBeLessThan(limitInKilobytes);
  for (const locale of locales.filter((other) => other !== baseLocale)) {
    expect(total(locale), locale).toBeGreaterThan(1);
    expect(total(locale), locale).toBeLessThan(translationLimitInKilobytes);
  }
});
