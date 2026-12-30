// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/ui/styles/tokens.css', 'utf8');

/** Finds the colour a token has in one theme, following var() references. */
function colour(token: string, theme: 'light' | 'dark'): string {
  const value = new RegExp(`--${token}: ([^;]+);`).exec(css)?.[1];
  if (!value) throw new Error(`Missing token --${token}`);
  const reference = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
  if (reference) return colour(reference, theme);
  const pair = /^light-dark\((#\w{6}), (#\w{6})\)$/.exec(value);
  const hex = pair?.[theme === 'light' ? 1 : 2];
  if (!hex) throw new Error(`--${token} is not a light-dark() pair`);
  return hex;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => x - y,
  );
  return (light + 0.05) / (dark + 0.05);
}

const backgrounds = ['ground', 'surface', 'accent-soft'];
const verdicts = ['good-soft', 'bad-soft'];
const codeTokens = [...css.matchAll(/--(code-token-[\w-]+):/g)].map(
  (match) => match[1] ?? '',
);

/** WCAG AA asks for 4.5 for text, and 3 for borders and controls. */
const pairs: [string, string[], number][] = [
  ['ink', [...backgrounds, ...verdicts], 4.5],
  ['ink-soft', backgrounds, 4.5],
  ['accent', backgrounds, 4.5],
  ['accent-ink', ['accent'], 4.5],
  ['good', ['ground', 'surface', 'good-soft'], 4.5],
  ['bad', ['ground', 'surface', 'bad-soft'], 4.5],
  ['line-strong', ['ground', 'surface'], 3],
  ...codeTokens.map((token): [string, string[], number] => [
    token,
    ['surface'],
    4.5,
  ]),
];

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  it.each(
    pairs.flatMap(([token, others, minimum]) =>
      others.map((other) => [token, other, minimum] as const),
    ),
  )('%s on %s reaches %d', (token, other, minimum) => {
    expect(
      contrast(colour(token, theme), colour(other, theme)),
    ).toBeGreaterThanOrEqual(minimum);
  });
});
