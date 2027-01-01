/** A piece of code with its colour, or a blank for the learner to fill in. */
export type CodeToken = { text: string; color: Color } | { blank: string };

export type CodeLine = CodeToken[];

/**
 * The colours of each piece of code, by language and then by `highlightKey`.
 * The code itself is left out, because the course already contains it.
 */
export type Highlights = Record<string, Record<string, string>>;

/** The colours that the theme can use. Each is a CSS variable. */
const colors = [
  'foreground',
  'token-keyword',
  'token-function',
  'token-string',
  'token-string-expression',
  'token-constant',
  'token-comment',
  'token-parameter',
  'token-punctuation',
  'token-link',
] as const;

export type Color = (typeof colors)[number];

export function isColor(name: string): name is Color {
  return (colors as readonly string[]).includes(name);
}

const firstLetter = 'a'.charCodeAt(0);
const blankMark = '_';

/** A short name for a piece of code. */
export function highlightKey(code: string): string {
  let hash = 5381;
  for (let index = 0; index < code.length; index++) {
    hash = (Math.imul(hash, 33) ^ code.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36);
}

/**
 * Writes lines as runs of a letter for the colour and a length, which is left
 * out if it's 1. So "b2a" is two characters of the second colour and then one
 * of the first. Line breaks count as characters.
 */
export function packLines(lines: readonly CodeLine[]): string {
  const runs: { mark: string; length: number }[] = [];
  const add = (mark: string, length: number) => {
    const last = runs.at(-1);
    if (last?.mark === mark && mark !== blankMark) last.length += length;
    else runs.push({ mark, length });
  };
  const letter = (color: Color) =>
    String.fromCharCode(firstLetter + colors.indexOf(color));
  lines.forEach((line, index) => {
    if (index > 0) add(letter('foreground'), 1);
    for (const token of line) {
      if ('blank' in token) add(blankMark, `[[${token.blank}]]`.length);
      else add(letter(token.color), token.text.length);
    }
  });
  return runs
    .map(({ mark, length }) => (length === 1 ? mark : `${mark}${length}`))
    .join('');
}

/** Cuts code into coloured pieces, or into plain lines without `packed`. */
export function unpackLines(
  code: string,
  packed = `a${code.length}`,
): CodeLine[] {
  let line: CodeLine = [];
  const lines = [line];
  let position = 0;
  for (const [, mark = '', length] of packed.matchAll(/([a-z_])(\d*)/g)) {
    const start = position;
    position += Number(length || 1);
    const text = code.slice(start, position);
    if (mark === blankMark) {
      line.push({ blank: text.slice('[['.length, -']]'.length) });
      continue;
    }
    const color = colors[mark.charCodeAt(0) - firstLetter] ?? 'foreground';
    for (const [index, part] of text.split('\n').entries()) {
      if (index > 0) lines.push((line = []));
      if (part) line.push({ text: part, color });
    }
  }
  return lines;
}
