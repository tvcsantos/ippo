/* global console, process, URL, window */
// node promo/source/render.mjs            makes ../ippo-intro.mp4
// node promo/source/render.mjs preview    plays the video in a browser
// node promo/source/render.mjs stills 5,9 saves the pictures at 5 s and 9 s
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from '@playwright/test';
import { DURATION } from './cues.js';

const FPS = 60;
const WORKERS = 8;
const here = import.meta.dirname;
const build = join(here, 'build');
const fonts = join(
  here,
  '../../node_modules/@fontsource/zen-maru-gothic/files',
);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = path.startsWith('/fonts/')
    ? join(fonts, path.slice('/fonts/'.length))
    : join(here, path === '/' ? 'index.html' : path);
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'content-type': types[extname(file)] ?? '' });
    response.end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const address = `http://127.0.0.1:${server.address().port}/`;

/** Saves the picture at each time, sharing the work between several pages. */
async function capture(times, folder, quality) {
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch();
  let next = 0;
  const work = async () => {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    await page.goto(`${address}?capture`);
    await page.waitForFunction(() => window.ready);
    while (next < times.length) {
      const index = next++;
      await page.evaluate((t) => window.render(t), times[index]);
      const name = `${String(index).padStart(5, '0')}.jpg`;
      await page.screenshot({
        path: join(folder, name),
        type: 'jpeg',
        quality,
      });
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(WORKERS, times.length) }, work),
  );
  await browser.close();
}

const [mode, list = ''] = process.argv.slice(2);
if (mode === 'preview') {
  console.log(`Open ${address} (no sound). Press Ctrl+C to stop.`);
} else if (mode === 'stills') {
  const folder = join(build, 'stills');
  await capture(list.split(',').map(Number), folder, 90);
  console.log(`Saved in ${folder}`);
  server.close();
} else {
  const frames = Array.from(
    { length: Math.round(DURATION * FPS) },
    (_, index) => index / FPS,
  );
  await Promise.all([
    capture(frames, join(build, 'frames'), 97),
    import('./audio.mjs'),
  ]);
  const output = join(here, '../ippo-intro.mp4');
  // prettier-ignore
  execFileSync('ffmpeg', [
    '-v', 'error', '-y',
    '-framerate', String(FPS), '-i', join(build, 'frames/%05d.jpg'),
    '-i', join(build, 'soundtrack.wav'),
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-af', 'volume=5dB,alimiter=limit=0.84:level=false',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
    '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    output,
  ], { stdio: 'inherit' });
  console.log(`Saved ${output}`);
  server.close();
}
