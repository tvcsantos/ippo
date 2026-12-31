import { expect, it } from 'vitest';
import { textBlocks } from './textBlocks.ts';

it.each([
  ['One line', ['One line']],
  ['One\nparagraph\n\nAnother\n', ['One\nparagraph', 'Another']],
  ['Before:\n\n- a\n- b\n\nAfter', ['Before:', ['a', 'b'], 'After']],
  ['Before:\n- a\n- b\nAfter', ['Before:', ['a', 'b'], 'After']],
  ['- a long\n  item\n- b', [['a long item', 'b']]],
  ['5 - 3 = 2\n-1 is less', ['5 - 3 = 2\n-1 is less']],
])('splits %j', (text, blocks) => {
  expect(textBlocks(text)).toEqual(blocks);
});
