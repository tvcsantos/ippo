/** Drawings of one course by file name. The build has checked each of them. */
export type Images = Record<string, string>;

const words = />([^<>]+)</g;

/** The words in a drawing, each under itself, ready to be translated. */
export function wordsIn(svg: string): Record<string, string> {
  const found = [...svg.matchAll(words)].map(([, text = '']) => text.trim());
  return Object.fromEntries(found.filter(Boolean).map((text) => [text, text]));
}

/** Puts other words in a drawing, by the English ones that they replace. */
export function withWords(svg: string, labels: Record<string, string>): string {
  return svg.replace(words, (match, text: string) => {
    const label = labels[text.trim()];
    return label === undefined ? match : `>${escapeText(label)}<`;
  });
}

const escapeText = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Colours from tokens.css that suit drawings in both themes. */
export const imageColours = [
  'ink',
  'ink-soft',
  'line',
  'line-strong',
  'surface',
  'accent',
  'accent-soft',
  'good',
  'good-soft',
  'bad',
  'bad-soft',
];
