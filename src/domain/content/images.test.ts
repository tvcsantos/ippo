import { expect, it } from 'vitest';
import { wordsIn, withWords } from './images.ts';

const svg =
  '<svg viewBox="0 0 9 9">\n  <text>Battery</text>\n  <path d="M0 0" />\n  <text> 9 V </text>\n</svg>';

it('lists the words in a drawing', () => {
  expect(wordsIn(svg)).toEqual({ Battery: 'Battery', '9 V': '9 V' });
});

it('replaces only the words that have a translation', () => {
  expect(withWords(svg, { Battery: 'Pilha' })).toBe(
    svg.replace('Battery', 'Pilha'),
  );
  expect(withWords(svg, {})).toBe(svg);
});

it('never turns words into markup', () => {
  expect(withWords(svg, { Battery: '<b>&' })).toContain(
    '<text>&lt;b&gt;&amp;</text>',
  );
});
