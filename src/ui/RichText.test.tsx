import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { RichText } from './RichText.tsx';

const html = (text: string) =>
  renderToStaticMarkup(<RichText text={text} inline />).replace(
    / class="[^"]*"/g,
    '',
  );

it('formats code, bold text and code in bold text', () => {
  expect(html('Use `map` **now**')).toContain(
    'Use <code>map</code> <strong>now</strong>',
  );
  expect(html('the **`?` operator**')).toContain(
    'the <strong><code>?</code> operator</strong>',
  );
});

it('leaves stars inside code alone', () => {
  expect(html('**two** stars: `**n > 10`')).toContain(
    '<strong>two</strong> stars: <code>**n &gt; 10</code>',
  );
});
