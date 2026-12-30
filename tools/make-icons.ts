/** Draws the PNG icons from their SVG sources. Run after changing either. */
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const icons = [
  { source: 'public/icon.svg', output: 'public/icon-192.png', size: 192 },
  { source: 'public/icon.svg', output: 'public/icon-512.png', size: 512 },
  // Systems crop these to their own shape, so the background fills them.
  {
    source: 'tools/icons/icon-full.svg',
    output: 'public/icon-maskable-512.png',
    size: 512,
  },
  {
    source: 'tools/icons/icon-full.svg',
    output: 'public/apple-touch-icon.png',
    size: 180,
  },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const { source, output, size } of icons) {
  const svg = await readFile(source, 'utf8');
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>body{margin:0}svg{display:block;width:100vw}</style>${svg}`,
  );
  await page.screenshot({ path: output, omitBackground: true });
}
await browser.close();
