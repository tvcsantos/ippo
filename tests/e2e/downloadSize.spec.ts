import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';

const guide = join('dist', 'docs', '/');

/** Enough for a first visit in about 2 seconds on slow 4G. */
const limitInKilobytes = 350;

test('the app and a course stay small enough for a slow phone', async () => {
  test.skip(test.info().project.name !== 'phone', 'The files are the same');
  const files = await readdir('dist', { recursive: true, withFileTypes: true });
  const sizes = await Promise.all(
    files
      .filter((file) => file.isFile())
      .filter((file) => !join(file.parentPath, file.name).startsWith(guide))
      .map(async (file) => {
        const body = await readFile(join(file.parentPath, file.name));
        const [, course, part] =
          /^course-(.+)-(assets|[a-z]{2}(?:-[A-Z]{2})?)-.{8}\.js$/.exec(
            file.name,
          ) ?? [];
        return {
          course,
          part,
          // Fonts and images are already compressed.
          size:
            (['.woff2', '.png'].includes(extname(file.name))
              ? body.length
              : gzipSync(body).length) / 1000,
        };
      }),
  );
  // Everything else is downloaded on the first visit, to work offline.
  const app = sizes
    .filter(({ course }) => !course)
    .reduce((sum, { size }) => sum + size, 0);
  expect(app).toBeGreaterThan(100);

  const texts = sizes.filter(({ part }) => part && part !== 'assets');
  expect(texts.length).toBeGreaterThan(1);
  for (const { course, part, size } of texts) {
    const assets = sizes.find(
      (file) => file.course === course && file.part === 'assets',
    );
    const total = app + size + (assets?.size ?? 0);
    console.log(`${course} ${part}: ${total.toFixed()} kB`);
    expect(total, `${course} ${part}`).toBeLessThan(limitInKilobytes);
  }
});
