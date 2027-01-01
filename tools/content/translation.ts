import { createHash } from 'node:crypto';
import type { Course, Lesson } from '../../src/domain/content/schema.ts';
import { isNumber } from '../../src/domain/exercises/normalise.ts';

/**
 * The words of a lesson or course without anything else. Lists of things with
 * an ID become objects, so that a translation can name each one.
 */
export interface TextTree {
  [key: string]: string | string[] | TextTree;
}

const textFields = new Set(
  'name title summary body prompt hint explanation feedback text label left right alt caption'.split(
    ' ',
  ),
);
/** Code is the same in every language. */
const codeFields = new Set(['snippet', 'blocks', 'code']);

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasId = (value: unknown): value is Fields & { id: string } =>
  isObject(value) && typeof value.id === 'string';

/** Everything that a translator has to put into words. */
export function textOf(value: unknown, typed = false): TextTree {
  // Answers that learners type as words differ by language. Code doesn't.
  const words = typed || (isObject(value) && value.type === 'fill-text');
  const entries: [string, unknown][] = Array.isArray(value)
    ? value.filter(hasId).map((item) => [item.id, item])
    : isObject(value)
      ? Object.entries(value).filter(([key]) => !codeFields.has(key))
      : [];
  const text: TextTree = {};
  for (const [key, child] of entries) {
    if (typeof child === 'string') {
      if (textFields.has(key)) text[key] = child;
    } else if (key === 'labels' && isObject(child)) {
      // The words in a drawing, by the English ones.
      text[key] = child as Record<string, string>;
    } else if (key === 'accept' && Array.isArray(child)) {
      const accept = child as string[];
      if (words && !accept.every(isNumber)) text[key] = accept;
    } else {
      const inner = textOf(child, words);
      if (Object.keys(inner).length > 0) text[key] = inner;
    }
  }
  return text;
}

const strayQuotes = 'remove the quote marks around the text';

/**
 * Whether YAML would show its own quote marks to learners, because the text was
 * quoted twice. Text that only contains quotes, such as "a" or "b", is fine.
 */
function isQuotedTwice(text: string): boolean {
  return /^'.+'$/s.test(text) || /^"[^"]+"$/.test(text);
}

/** Lists the texts that are quoted twice, by where they are. */
export function findStrayQuotes(text: TextTree, path: string[] = []): string[] {
  return Object.entries(text).flatMap(([key, words]) => {
    const here = [...path, key];
    // Typed answers are lists. They may need quotes, like the character 'C'.
    if (Array.isArray(words)) return [];
    if (typeof words !== 'string') return findStrayQuotes(words, here);
    return isQuotedTwice(words.trim())
      ? [`${here.join(' > ')}: ${strayQuotes}`]
      : [];
  });
}

/** Puts other words in the same places. */
export function withText<T>(value: T, text: TextTree): T;
export function withText(value: unknown, text: TextTree): unknown {
  const replace = (child: unknown, words: TextTree[string] | undefined) =>
    typeof words === 'object' && !Array.isArray(words)
      ? withText(child, words)
      : (words ?? child);
  if (Array.isArray(value)) {
    return value.map((item: unknown) =>
      hasId(item) ? replace(item, text[item.id]) : item,
    );
  }
  return {
    ...(value as Fields),
    ...Object.fromEntries(
      Object.entries(text).map(([key, words]) => [
        key,
        replace((value as Fields)[key], words),
      ]),
    ),
  };
}

/** Keeps the words that have a place in the English text, and lists the rest. */
export function fitText(
  english: TextTree,
  translation: unknown,
  path: string[] = [],
): { text: TextTree; problems: string[] } {
  const text: TextTree = {};
  const problems: string[] = [];
  const given = isObject(translation) ? translation : {};
  const report = (key: string, problem: string) =>
    problems.push(`${[...path, key].join(' > ')}: ${problem}`);

  for (const [key, original] of Object.entries(english)) {
    const words = given[key];
    if (words === undefined || words === null) {
      report(key, 'not translated');
    } else if (typeof original === 'string') {
      if (typeof words !== 'string' || !words.trim()) {
        report(key, 'must be text');
      } else if (isQuotedTwice(words.trim())) report(key, strayQuotes);
      else text[key] = words.trim();
    } else if (Array.isArray(original)) {
      if (
        Array.isArray(words) &&
        words.length > 0 &&
        words.every((word) => typeof word === 'string' && word.trim())
      ) {
        text[key] = words as string[];
      } else report(key, 'must be a list of texts');
    } else if (!isObject(words)) {
      report(key, 'must contain the translated parts');
    } else {
      const inner = fitText(original, words, [...path, key]);
      text[key] = inner.text;
      problems.push(...inner.problems);
    }
  }
  for (const key of Object.keys(given)) {
    if (!(key in english)) report(key, 'has no place in the English text');
  }
  return { text, problems };
}

/** The parts of a lesson that a translation depends on. */
export function lessonSource(lesson: Lesson) {
  return { ...lesson, minutes: undefined, review: undefined };
}

/** The texts of a course that don't belong to a lesson. */
export function courseSource({ name, summary, concepts, units }: Course) {
  return {
    name,
    summary,
    concepts: concepts.map(({ id, name, summary }) => ({ id, name, summary })),
    units: units.map(({ id, title, summary }) => ({ id, title, summary })),
  };
}

/**
 * Identifies the English version that a translation was made from.
 *
 * The first half changes with anything but words, such as a right answer. A
 * translation would then be wrong. The second half changes with the words.
 */
export function fingerprint(source: object): string {
  const text = textOf(source);
  const structure = withText<object>(source, emptied(text));
  return `${hash(structure)}-${hash(text)}`;
}

function emptied(text: TextTree): TextTree {
  return Object.fromEntries(
    Object.entries(text).map(([key, words]) => [
      key,
      typeof words === 'string' || Array.isArray(words) ? '' : emptied(words),
    ]),
  );
}

function hash(value: unknown): string {
  return createHash('sha256')
    .update(JSON.stringify(value))
    .digest('hex')
    .slice(0, 8);
}
