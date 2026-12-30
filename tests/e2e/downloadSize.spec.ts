import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

const guide = join('dist', 'docs', '/');

/** Enough for a first visit in about 2 seconds on slow 4G. */
const limitInKilobytes = 350;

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
        // Fonts and images are already compressed.
        return ['.woff2', '.png'].includes(extname(file.name))
          ? body.length
          : gzipSync(body).length;
      }),
  );
  const total = sizes.reduce((sum, size) => sum + size, 0) / 1000;
  expect(total).toBeGreaterThan(100);
  expect(total).toBeLessThan(limitInKilobytes);
});
