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

/**
 * Compares a typed word or number, as a patient teacher would.
 *
 * Capital letters and extra spaces don't matter. Numbers can be written in
 * the ways that different countries use, such as 2.5 and 2,5.
 */
export function sameText(accepted: string, typed: string): boolean {
  if (isNumber(accepted)) return readNumber(typed).includes(Number(accepted));
  return normaliseText(accepted) === normaliseText(typed);
}

function normaliseText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\.$/, '');
}

/** Whether a lesson's answer is a number, such as 1000, 0.2 or -5. */
export function isNumber(accepted: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(accepted);
}

/** Every number that the text could mean. "1,000" is 1000 or 1. */
function readNumber(typed: string): number[] {
  const text = typed.replace(/\s/g, '').replace('\u2212', '-');
  const meanings: number[] = [];
  if (/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(text)) {
    meanings.push(Number(text.replace(',', '.')));
  }
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) {
    meanings.push(Number(text.replaceAll(',', '')));
  }
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)) {
    meanings.push(Number(text.replaceAll('.', '').replace(',', '.')));
  }
  return meanings;
}
