/**
 * Splits course text into paragraphs, and lists of items.
 *
 * Each line that starts with "- " is an item. A list can follow a paragraph
 * with or without an empty line between them.
 */
export function textBlocks(text: string): (string | string[])[] {
  return text
    .trim()
    .split(/\n\s*\n/)
    .flatMap((part) => {
      const blocks: (string | string[])[] = [];
      for (const line of part.split('\n')) {
        const last = blocks.at(-1);
        if (line.startsWith('- ')) {
          if (Array.isArray(last)) last.push(line.slice(2));
          else blocks.push([line.slice(2)]);
        } else if (Array.isArray(last)) {
          // A long item can go on in the next line, if it's indented.
          if (/^\s/.test(line)) last.push(`${last.pop() ?? ''} ${line.trim()}`);
          else blocks.push(line);
        } else if (last === undefined) {
          blocks.push(line);
        } else {
          blocks.push(`${String(blocks.pop())}\n${line}`);
        }
      }
      return blocks;
    });
}
