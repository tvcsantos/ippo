/** Compares code, ignoring whitespace that does not separate two words. */
export function sameCode(a: string, b: string): boolean {
  return normaliseCode(a) === normaliseCode(b);
}

function normaliseCode(code: string): string {
  return code
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(?<=\W) | (?=\W)/g, '');
}

/** Compares output, ignoring line-ending style and trailing whitespace. */
export function sameOutput(a: string, b: string): boolean {
  return normaliseOutput(a) === normaliseOutput(b);
}

function normaliseOutput(output: string): string {
  return output
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}
