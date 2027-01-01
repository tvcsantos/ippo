import { courses } from 'virtual:content';
import { describe, expect, it } from 'vitest';
import { allLessons, isExercise } from '../content/course.ts';
import {
  fillCodeSchema,
  fillTextSchema,
  matchPairsSchema,
  multipleAnswerSchema,
  multipleChoiceSchema,
  orderItemsSchema,
  predictOutputSchema,
  reorderCodeSchema,
  trueFalseSchema,
} from '../content/schema.ts';
import { sameText } from './normalise.ts';
import { handlerFor } from './registry.ts';
import { assembleCode } from './reorder.ts';

const base = {
  id: 'example',
  concepts: ['moves'],
  difficulty: 1,
  prompt: 'Prompt',
  hint: 'Hint',
  explanation: 'Explanation',
};

const choice = multipleChoiceSchema.parse({
  ...base,
  type: 'multiple-choice',
  options: [
    { id: 'a', text: 'A', feedback: 'Not A' },
    { id: 'b', text: 'B' },
  ],
  answer: 'b',
});
const fill = fillCodeSchema.parse({
  ...base,
  type: 'fill-code',
  snippet: { code: 'let b = [[copy]];', expect: { compiles: true } },
  blanks: { copy: { label: 'Copy', accept: ['a.clone()', '&mut a'] } },
});
const predict = predictOutputSchema.parse({
  ...base,
  type: 'predict-output',
  snippet: { code: 'code', expect: { output: 'one\ntwo' } },
});

describe('multiple choice', () => {
  it('explains a wrong option', () => {
    const handler = handlerFor(choice);
    expect(handler.isAnswered(choice, null)).toBe(false);
    expect(handler.evaluate(choice, 'a')).toEqual({
      correct: false,
      feedback: 'Not A',
    });
    expect(handler.evaluate(choice, 'b').correct).toBe(true);
  });
});

describe('fill in the code', () => {
  it.each([
    ['a.clone()', true],
    ['  a . clone( ) ', true],
    ['& mut  a', true],
    ['&muta', false],
    ['a', false],
  ])('evaluates %j as %s', (copy, correct) => {
    expect(handlerFor(fill).evaluate(fill, { copy }).correct).toBe(correct);
  });

  it('needs every blank to be filled in', () => {
    expect(handlerFor(fill).isAnswered(fill, { copy: ' ' })).toBe(false);
  });
});

describe('predict the output', () => {
  it.each([
    ['one\ntwo', true],
    ['one  \r\ntwo\n', true],
    ['one two', false],
    ['One\ntwo', false],
  ])('evaluates %j as %s', (answer, correct) => {
    expect(handlerFor(predict).evaluate(predict, answer).correct).toBe(correct);
  });
});

describe('multiple answer', () => {
  const exercise = multipleAnswerSchema.parse({
    ...base,
    type: 'multiple-answer',
    options: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B', feedback: 'Not B' },
      { id: 'c', text: 'C' },
    ],
    answers: ['a', 'c'],
  });
  const evaluate = (answer: string[]) =>
    handlerFor(exercise).evaluate(exercise, answer);

  it('needs exactly the right options, in any order', () => {
    expect(evaluate(['c', 'a']).correct).toBe(true);
    expect(evaluate(['a', 'b', 'c'])).toEqual({
      correct: false,
      feedback: 'Not B',
    });
  });

  it('says when something is missing', () => {
    expect(evaluate(['a'])).toEqual({
      correct: false,
      remark: { kind: 'incomplete' },
    });
  });
});

it('evaluates true or false', () => {
  const exercise = trueFalseSchema.parse({
    ...base,
    type: 'true-false',
    answer: false,
    feedback: 'Look again',
  });
  const handler = handlerFor(exercise);
  expect(handler.isAnswered(exercise, null)).toBe(false);
  expect(handler.isAnswered(exercise, false)).toBe(true);
  expect(handler.evaluate(exercise, false).correct).toBe(true);
  expect(handler.evaluate(exercise, true).feedback).toBe('Look again');
});

describe('reorder code', () => {
  const source = {
    ...base,
    type: 'reorder-code',
    snippet: {
      code: 'fn main() {\n    [[blocks]]\n}',
      expect: { output: 'x' },
    },
    blocks: [
      { id: 'a', code: 'let a = 1;' },
      { id: 'b', code: 'if a > 0 {\n    run();\n}' },
      { id: 'c', code: 'stop();' },
    ],
    alternatives: [['a', 'c', 'b']],
    start: ['c', 'a', 'b'],
  };
  const exercise = reorderCodeSchema.parse(source);

  it('accepts the listed orders only', () => {
    const evaluate = (answer: string[]) =>
      handlerFor(exercise).evaluate(exercise, answer).correct;
    expect(evaluate(['a', 'b', 'c'])).toBe(true);
    expect(evaluate(['a', 'c', 'b'])).toBe(true);
    expect(evaluate(exercise.start)).toBe(false);
  });

  it('indents blocks to match the surrounding code', () => {
    expect(assembleCode(exercise, ['a', 'b', 'c'])).toBe(
      [
        'fn main() {',
        '    let a = 1;',
        '    if a > 0 {',
        '        run();',
        '    }',
        '    stop();',
        '}',
      ].join('\n'),
    );
  });

  it.each([
    [{ start: ['a', 'c', 'b'] }, 'already be correct'],
    [{ start: ['a', 'b'] }, 'each block once'],
    [{ alternatives: [['a', 'a', 'b']] }, 'each block once'],
    [{ snippet: { ...source.snippet, code: 'fn main() {}' } }, '[[blocks]]'],
  ])('rejects %j', (change, message) => {
    expect(() => reorderCodeSchema.parse({ ...source, ...change })).toThrow(
      message,
    );
  });
});

describe('match pairs', () => {
  const source = {
    ...base,
    type: 'match-pairs',
    pairs: ['a', 'b', 'c'].map((id) => ({
      id,
      left: `left ${id}`,
      right: `right ${id}`,
    })),
    start: ['b', 'c', 'a'],
  };
  const exercise = matchPairsSchema.parse(source);
  const handler = handlerFor(exercise);

  it('needs every pair, then counts the right ones', () => {
    expect(handler.isAnswered(exercise, { a: 'a', b: 'b' })).toBe(false);
    expect(handler.evaluate(exercise, { a: 'a', b: 'c', c: 'b' })).toEqual({
      correct: false,
      remark: { kind: 'pairs-right', right: 1, total: 3 },
    });
    expect(handler.evaluate(exercise, handler.solution(exercise)).correct).toBe(
      true,
    );
  });

  it.each([
    [{ start: ['a', 'b', 'c'] }, 'same order'],
    [{ start: ['a', 'b'] }, 'each pair once'],
    [
      { pairs: source.pairs.map((pair) => ({ ...pair, right: 'same' })) },
      'must differ',
    ],
  ])('rejects %j', (change, message) => {
    expect(() => matchPairsSchema.parse({ ...source, ...change })).toThrow(
      message,
    );
  });
});

describe('fill in the text', () => {
  const source = {
    ...base,
    type: 'fill-text',
    text: 'A [[kind]] battery gives [[volts]] V.',
    blanks: {
      kind: { label: 'Kind', accept: ['small', 'AA'] },
      volts: { label: 'Volts', accept: ['1.5'] },
    },
    feedback: 'Look again',
  };
  const exercise = fillTextSchema.parse(source);
  const handler = handlerFor(exercise);

  it('needs every blank to be right', () => {
    expect(handler.isAnswered(exercise, { kind: 'aa', volts: ' ' })).toBe(
      false,
    );
    expect(
      handler.evaluate(exercise, { kind: 'aa', volts: '1,5' }).correct,
    ).toBe(true);
    expect(handler.evaluate(exercise, { kind: 'aa', volts: '15' })).toEqual({
      correct: false,
      feedback: 'Look again',
    });
  });

  it.each([
    ['direct', ' Direct ', true],
    ['direct', 'direct.', true],
    ['green tea', 'Green  tea', true],
    ["Ohm's law", 'ohm’s law', true],
    ['direct', 'indirect', false],
    ['2.5', '2,5', true],
    ['2.5', '2.50', true],
    ['0.2', '.2', true],
    ['1000', '1,000', true],
    ['1000', '1.000', true],
    ['1000', '1 000', true],
    ['1234.5', '1.234,5', true],
    ['-5', '−5', true],
    ['2.5', '25', false],
    ['1000', '1,00', false],
    ['6', 'six', false],
    ['6', '', false],
  ])('compares %j with %j', (accepted, typed, same) => {
    expect(sameText(accepted, typed)).toBe(same);
  });

  it.each([
    [{ text: 'No blanks' }],
    [{ text: '[[kind]] and [[kind]] and [[volts]]' }],
    [{ text: '[[kind]] and [[other]]' }],
  ])('rejects %j', (change) => {
    expect(() => fillTextSchema.parse({ ...source, ...change })).toThrow(
      'exactly once',
    );
  });
});

describe('order items', () => {
  const source = {
    ...base,
    type: 'order-items',
    items: ['a', 'b', 'c'].map((id) => ({ id, text: `Step ${id}` })),
    alternatives: [['b', 'a', 'c']],
    start: ['c', 'b', 'a'],
  };
  const exercise = orderItemsSchema.parse(source);
  const evaluate = (answer: string[]) =>
    handlerFor(exercise).evaluate(exercise, answer);

  it('accepts the listed orders, and counts what is in place', () => {
    expect(evaluate(['a', 'b', 'c']).correct).toBe(true);
    expect(evaluate(['b', 'a', 'c']).correct).toBe(true);
    expect(evaluate(['c', 'b', 'a'])).toEqual({
      correct: false,
      remark: { kind: 'items-in-place', right: 1, total: 3 },
    });
    expect(evaluate(['c', 'a', 'b'])).toEqual({
      correct: false,
      remark: { kind: 'items-in-place', right: 1, total: 3 },
    });
  });

  it('says when nothing is in place', () => {
    const strict = orderItemsSchema.parse({
      ...source,
      alternatives: undefined,
    });
    expect(handlerFor(strict).evaluate(strict, ['b', 'c', 'a']).remark).toEqual(
      { kind: 'items-in-place', right: 0, total: 3 },
    );
  });

  it.each([
    [{ start: ['b', 'a', 'c'] }, 'already be correct'],
    [{ start: ['a', 'b'] }, 'each item once'],
    [
      { items: source.items.map((item) => ({ ...item, text: 'same' })) },
      'must differ',
    ],
  ])('rejects %j', (change, message) => {
    expect(() => orderItemsSchema.parse({ ...source, ...change })).toThrow(
      message,
    );
  });
});

it('accepts the solution of every exercise in every language', async () => {
  const loaded = await Promise.all(
    courses.flatMap(({ texts }) =>
      Object.values(texts).map((load) => load?.()),
    ),
  );
  const exercises = loaded
    .flatMap((text) => (text ? allLessons(text.course) : []))
    .flatMap((lesson) => lesson.steps)
    .filter(isExercise);
  expect(exercises.length).toBeGreaterThan(0);
  for (const exercise of exercises) {
    const handler = handlerFor(exercise);
    const solution = handler.solution(exercise);
    expect(handler.isAnswered(exercise, solution)).toBe(true);
    expect(handler.evaluate(exercise, solution).correct).toBe(true);
  }
});
