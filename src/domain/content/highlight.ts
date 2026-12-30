/** A piece of code with its colour, or a blank for the learner to fill in. */
export type CodeToken =
  { text: string; color?: string | undefined } | { blank: string };

export type CodeLine = CodeToken[];

/** Highlighted code by language, then by the exact source text. */
export type Highlights = Record<string, Record<string, CodeLine[]>>;
