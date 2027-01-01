import { expect, it } from 'vitest';
import { packLines, unpackLines, type CodeLine } from './highlight.ts';

const code = 'let x =\n\n  [[value]];';
const lines: CodeLine[] = [
  [
    { text: 'let', color: 'token-keyword' },
    { text: ' x ', color: 'foreground' },
    { text: '=', color: 'token-keyword' },
  ],
  [],
  [
    { text: '  ', color: 'foreground' },
    { blank: 'value' },
    { text: ';', color: 'foreground' },
  ],
];

it('packs colours without the code, and unpacks them again', () => {
  const packed = packLines(lines);
  expect(packed).toBe('b3a3ba4_9a');
  expect(unpackLines(code, packed)).toEqual(lines);
});

it('shows code without colours as plain lines', () => {
  expect(unpackLines('a\n\nb')).toEqual([
    [{ text: 'a', color: 'foreground' }],
    [],
    [{ text: 'b', color: 'foreground' }],
  ]);
  expect(unpackLines('')).toEqual([[]]);
});
