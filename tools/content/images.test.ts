// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { imageColours } from '../../src/domain/content/images.ts';
import { findImageProblem } from './images.ts';

const drawing = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${content}</svg>`;

it('accepts shapes and text in theme colours', () => {
  const svg = drawing(`
    <g transform="translate(1 2)" fill="none" stroke="var(--accent, #2d4b96)">
      <path d="M0 0L10 10" />
    </g>
    <text x="5" y="5" fill="currentColor">2 A</text>`);
  expect(findImageProblem(`${svg}\n`)).toBeUndefined();
});

it.each([
  ['a script', drawing('<script>alert(1)</script>'), '<script>'],
  ['HTML', drawing('<foreignObject><p>Hi</p></foreignObject>'), 'foreignObj'],
  ['an event handler', drawing('<g onclick="go()" />'), '"onclick"'],
  ['a link', drawing('<g href="https://example.com" />'), '"href"'],
  ['a style', drawing('<g style="fill: red" />'), '"style"'],
  ['an inherited name', drawing('<g constructor="1" />'), '"constructor"'],
  ['a fixed colour', drawing('<g fill="#ff0000" />'), 'fill="#ff0000"'],
  ['a loaded file', drawing('<g fill="url(x.svg)" />'), 'fill="url(x.svg)"'],
  ['an unknown colour', drawing('<g fill="var(--pink)" />'), 'var(--pink)'],
  ['a comment', drawing('\n<!-- hi -->'), 'line 2'],
  ['an entity', drawing('<text>&lt;</text>'), 'line 1'],
  ['loose words', drawing('hello'), '<text>'],
  ['wrong nesting', drawing('<g><path /></path></g>'), '</path>'],
  ['a missing end', '<svg viewBox="0 0 1 1">', 'never closed'],
  ['a second element', `${drawing('')}<g />`, 'single <svg>'],
  ['another element', '<g />', 'single <svg>'],
  ['a missing viewBox', '<svg></svg>', 'viewBox'],
  ['an empty file', '', 'empty'],
])('rejects %s', (_, svg, message) => {
  expect(findImageProblem(svg)).toContain(message);
});

it('offers only colours that exist', async () => {
  const tokens = await readFile('src/ui/styles/tokens.css', 'utf8');
  for (const name of imageColours) expect(tokens).toContain(`--${name}:`);
});
