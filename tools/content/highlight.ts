import { createCssVariablesTheme, createHighlighter } from 'shiki';
import {
  highlightKey,
  isColor,
  packLines,
  type CodeLine,
  type CodeToken,
  type Color,
  type Highlights,
} from '../../src/domain/content/highlight.ts';
import type {
  Course,
  FillCode,
  ReorderCode,
} from '../../src/domain/content/schema.ts';
import {
  acceptedOrders,
  assembleCode,
  splitAroundBlocks,
} from '../../src/domain/exercises/reorder.ts';

/** Colours come from CSS variables, so one result suits every theme. */
const theme = createCssVariablesTheme({ variablePrefix: '--code-' });

/** The name of a colour in the theme, without the CSS around it. */
function colorName(css = 'var(--code-foreground)'): Color {
  const name = css.replace(/^var\(--code-(.+)\)$/, '$1');
  if (!isColor(name)) throw new Error(`Unknown colour in code: ${css}`);
  return name;
}

/** Highlights every piece of code in a course ahead of time. */
export async function highlightCourse(course: Course): Promise<Highlights> {
  const { codeLanguage } = course;
  // The validator makes sure that these courses contain no code.
  if (codeLanguage === undefined) return {};
  const steps = course.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) => lesson.steps),
  );
  const languages = new Set([
    codeLanguage,
    ...steps.flatMap((step) => Object.keys(step.comparisons ?? {})),
  ]);
  const highlighter = await createHighlighter({
    themes: [theme],
    langs: [...languages],
  });
  const highlights: Highlights = {};
  const codeByKey = new Map<string, string>();

  function store(lang: string, code: string, lines: CodeLine[]) {
    const key = highlightKey(code);
    if ((codeByKey.get(key) ?? code) !== code) {
      throw new Error(`Two pieces of code have the same key: ${key}`);
    }
    codeByKey.set(key, code);
    (highlights[lang] ??= {})[key] = packLines(lines);
  }

  const tokenise = (lang: string, code: string) =>
    highlighter.codeToTokens(code, {
      lang: lang as 'rust',
      theme: theme.name ?? 'css-variables',
    }).tokens;

  function add(lang: string, code: string, blanks: FillCode['blanks'] = {}) {
    const { filled, ranges } = fillBlanks(code, blanks);
    const tokens = tokenise(lang, filled);
    const lines = tokens.map((line) =>
      line.flatMap(({ content, offset, color }) =>
        insertBlanks(content, offset, colorName(color), ranges),
      ),
    );
    store(lang, code, lines);
  }

  /** Highlights blocks within the whole program, then stores each part. */
  function addBlocks(lang: string, exercise: ReorderCode) {
    const parts = splitAroundBlocks(exercise.snippet.code);
    if (!parts) return;
    const lines = tokenise(
      lang,
      assembleCode(exercise, acceptedOrders(exercise)[0] ?? []),
    ).map((line) =>
      line.map(({ content, color }): CodeToken => ({
        text: content,
        color: colorName(color),
      })),
    );
    const take = (code: string, indent = 0) => {
      if (code === '') return;
      const own = lines.splice(0, code.split('\n').length);
      store(
        lang,
        code,
        own.map((line) => dropStart(line, indent)),
      );
    };
    take(parts.before);
    for (const { code } of exercise.blocks) take(code, parts.indent.length);
    take(parts.after);
  }

  for (const step of steps) {
    if (step.type === 'reorder-code') {
      addBlocks(codeLanguage, step);
    } else if (step.type === 'fill-code') {
      add(codeLanguage, step.snippet.code, step.blanks);
    } else if ('snippet' in step && step.snippet) {
      add(codeLanguage, step.snippet.code);
    }
    if (step.type === 'explanation') {
      for (const variant of Object.values(step.variants ?? {})) {
        if (variant?.snippet) add(codeLanguage, variant.snippet.code);
      }
    }
    for (const [lang, comparison] of Object.entries(step.comparisons ?? {})) {
      if (comparison.code) add(lang, comparison.code);
    }
  }
  highlighter.dispose();
  return highlights;
}

/** Removes characters from the start of a line. */
function dropStart(line: CodeLine, count: number): CodeLine {
  let left = count;
  return line.flatMap((token) => {
    if ('blank' in token || left === 0) return [token];
    const dropped = Math.min(left, token.text.length);
    left -= dropped;
    const text = token.text.slice(dropped);
    return text ? [{ ...token, text }] : [];
  });
}

interface BlankRange {
  id: string;
  start: number;
  end: number;
}

/** Fills blanks with an accepted answer so the code can be highlighted. */
function fillBlanks(code: string, blanks: FillCode['blanks']) {
  const ranges: BlankRange[] = [];
  let filled = '';
  let position = 0;
  for (const match of code.matchAll(/\[\[([a-z0-9-]+)\]\]/g)) {
    const id = match[1] ?? '';
    const answer = blanks[id]?.accept[0];
    if (answer === undefined) continue;
    filled += code.slice(position, match.index);
    ranges.push({
      id,
      start: filled.length,
      end: filled.length + answer.length,
    });
    filled += answer;
    position = match.index + match[0].length;
  }
  return { filled: filled + code.slice(position), ranges };
}

/** Replaces the parts of a token that belong to a blank. */
function insertBlanks(
  text: string,
  offset: number,
  color: Color,
  ranges: BlankRange[],
): CodeLine {
  const result: CodeToken[] = [];
  let position = offset;
  const end = offset + text.length;
  const push = (to: number) => {
    if (to > position) {
      result.push({ text: text.slice(position - offset, to - offset), color });
    }
  };
  for (const range of ranges) {
    if (range.end <= position || range.start >= end) continue;
    push(range.start);
    // A blank can span several tokens. Only the first one adds it.
    if (range.start >= offset) result.push({ blank: range.id });
    position = Math.min(range.end, end);
  }
  push(end);
  return result;
}
