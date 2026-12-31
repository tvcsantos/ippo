import { imageColours } from '../../src/domain/content/images.ts';

const number = String.raw`-?\d*\.?\d+`;
const numbers = new RegExp(String.raw`^${number}(?:[\s,]+${number})*$`);
const colour = new RegExp(
  `^(?:none|currentColor|var\\(--(?:${imageColours.join('|')})(?:, ?#[0-9a-f]{3,6})?\\))$`,
);
const oneOf = (...words: string[]) => new RegExp(`^(?:${words.join('|')})$`);

const elements = new Set(
  'svg g path line polyline polygon rect circle ellipse text tspan'.split(' '),
);

/** Every attribute a drawing can have, and the values it accepts. */
const attributes: Record<string, RegExp> = {
  ...Object.fromEntries(
    [
      ...['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry'],
      ...['dx', 'dy', 'width', 'height', 'points', 'opacity'],
      ...['stroke-width', 'stroke-dasharray', 'font-size', 'font-weight'],
    ].map((name) => [name, numbers]),
  ),
  xmlns: /^http:\/\/www\.w3\.org\/2000\/svg$/,
  viewBox: new RegExp(`^0 0 ${number} ${number}$`),
  d: /^[MLHVCSQTAZmlhvcsqtaz\d\s,.-]+$/,
  transform: /^(?:(?:translate|rotate|scale)\([\d\s,.-]+\)\s*)+$/,
  fill: colour,
  stroke: colour,
  'stroke-linecap': oneOf('butt', 'round', 'square'),
  'stroke-linejoin': oneOf('miter', 'round', 'bevel'),
  'text-anchor': oneOf('start', 'middle', 'end'),
};

const token =
  /<\/(?<close>[\w:-]+)\s*>|<(?<open>[\w:-]+)(?<attrs>(?:\s+[\w:-]+="[^"<>&]*")*)\s*(?<empty>\/?)>|(?<text>[^<>&]+)/y;

/**
 * Finds the first reason why a drawing can't be placed in the page.
 *
 * Drawings become part of the page, so only known shapes are allowed, and
 * nothing that could run code, load a file or ignore the learner's theme.
 */
export function findImageProblem(svg: string): string | undefined {
  const source = svg.trim();
  const open: string[] = [];
  let position = 0;
  while (position < source.length) {
    token.lastIndex = position;
    const groups = token.exec(source)?.groups;
    if (!groups) {
      const line = source.slice(0, position).split('\n').length;
      return `line ${line}: only tags, attributes in double quotes and plain text are allowed`;
    }
    const { close, open: name, attrs = '', empty, text } = groups;
    // Everything belongs to one <svg>, which comes first.
    if (open.length === 0 && (position > 0 || name !== 'svg')) {
      return 'must be a single <svg> element';
    }
    if (close !== undefined && open.pop() !== close) {
      return `</${close}> closes an element that isn't open`;
    }
    if (text?.trim() && !['text', 'tspan'].includes(open.at(-1) ?? '')) {
      return 'words must be inside a <text> element';
    }
    if (name !== undefined) {
      if (!elements.has(name) || (name === 'svg' && position > 0)) {
        return `<${name}> isn't allowed`;
      }
      for (const [, key = '', value = ''] of attrs.matchAll(
        /([\w:-]+)="([^"]*)"/g,
      )) {
        const accepted = Object.hasOwn(attributes, key)
          ? attributes[key]
          : undefined;
        if (!accepted) return `the attribute "${key}" isn't allowed`;
        if (!accepted.test(value)) return `${key}="${value}" isn't allowed`;
      }
      // Without it, the drawing can't adapt to the width of the screen.
      if (name === 'svg' && !/\sviewBox="/.test(attrs)) {
        return 'the <svg> element needs a viewBox';
      }
      if (!empty) open.push(name);
    }
    position = token.lastIndex;
  }
  if (source === '') return 'the file is empty';
  return open.length > 0 ? `<${open.at(-1)}> is never closed` : undefined;
}
