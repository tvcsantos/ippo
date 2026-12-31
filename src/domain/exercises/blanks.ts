/**
 * Splits a sentence around its [[blank-id]] markers. Text and blank IDs take
 * turns, starting with text, which can be empty.
 */
export function blankParts(sentence: string): string[] {
  return sentence.split(/\[\[([a-z0-9-]+)\]\]/);
}
