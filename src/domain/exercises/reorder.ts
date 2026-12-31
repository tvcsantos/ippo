// The content schema uses this file, so it can't import types from there.
interface Reorderable {
  snippet: { code: string };
  blocks: { id: string; code: string }[];
  alternatives?: string[][] | undefined;
}

const marker = /^([ \t]*)\[\[blocks\]\][ \t]*$/m;

/** Splits the code around the line that holds the blocks. */
export function splitAroundBlocks(code: string) {
  const match = marker.exec(code);
  if (!match) return undefined;
  return {
    before: code.slice(0, match.index).replace(/\n$/, ''),
    indent: match[1] ?? '',
    after: code.slice(match.index + match[0].length).replace(/^\n/, ''),
  };
}

/** The full program with its blocks in the given order. */
export function assembleCode(
  { snippet, blocks }: Reorderable,
  order: string[],
) {
  const parts = splitAroundBlocks(snippet.code);
  if (!parts) return snippet.code;
  const lines = order
    .flatMap((id) => blocks.find((block) => block.id === id)?.code ?? [])
    .flatMap((code) => code.split('\n'))
    .map((line) => (line === '' ? line : parts.indent + line));
  return [parts.before, ...lines, parts.after].filter(Boolean).join('\n');
}

export function sameOrder(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

/** Every order the learner may answer with. The first is the usual one. */
export function acceptedOrders(
  exercise: Pick<Reorderable, 'alternatives'> & { blocks: { id: string }[] },
): string[][] {
  return [
    exercise.blocks.map((block) => block.id),
    ...(exercise.alternatives ?? []),
  ];
}
