# Add an exercise type

An exercise type has three parts: a schema, a handler that checks answers, and the controls on the screen. TypeScript tells you if one is missing.

First, check that an [existing type](../content/schema.md#exercise-types) can't do the job. "Find the error" works well as `multiple-choice`, for example.

This page adds `short-answer`, where the learner types a word. It's a small example, not part of Ippo, where `fill-text` already does this job.

## 1. Schema

In `src/domain/content/schema.ts`, define the fields that a lesson author writes:

```ts
export const shortAnswerSchema = z.strictObject({
  ...exerciseBase,
  type: z.literal('short-answer'),
  snippet: snippetSchema.optional(),
  /** Every accepted answer. The first is shown as the solution. */
  accept: z.array(text).min(1),
});
export type ShortAnswer = z.infer<typeof shortAnswerSchema>;
```

Then add `shortAnswerSchema` to the list in `exerciseSchema`.

Use `.refine()` to reject exercises that make no sense, such as an answer that isn't an option. A clear message helps lesson authors.

## 2. Handler

`npm run typecheck` now points at `src/domain/exercises/registry.ts`. Import `ShortAnswer`, and add the kind of answer to `AnswerByType`:

```ts
'short-answer': string;
```

Write the handler above the `handlers` object:

```ts
const shortAnswer: ExerciseHandler<ShortAnswer, string> = {
  initialAnswer: () => '',
  isAnswered: (_, answer) => answer.trim() !== '',
  evaluate: (exercise, answer) => ({
    correct: exercise.accept.some(
      (accepted) => accepted.toLowerCase() === answer.trim().toLowerCase(),
    ),
  }),
  solution: (exercise) => exercise.accept[0] ?? '',
};
```

Then register it in `handlers`:

```ts
'short-answer': shortAnswer,
```

- `evaluate` can also return `feedback`. It must not give the answer away.
- `solution` must be an answer that `evaluate` accepts.
- Never run code that a learner typed.

[Checking answers](../architecture/evaluation.md) explains the four functions.

## 3. Controls

Create `src/ui/exercises/ShortAnswerInput.tsx`:

```tsx
import { useId } from 'react';
import type { ShortAnswer } from '../../domain/content/schema.ts';
import { CodeBlock } from '../CodeBlock.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function ShortAnswerInput({
  exercise,
  answer,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<ShortAnswer, string>) {
  const id = useId();
  return (
    <>
      {exercise.snippet && <CodeBlock code={exercise.snippet.code} />}
      <div className={styles.field}>
        <label htmlFor={id}>Answer</label>
        <input
          id={id}
          className={styles.output}
          value={answer}
          disabled={disabled}
          data-verdict={verdict}
          autoCapitalize="none"
          autoComplete="off"
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      </div>
    </>
  );
}
```

Import it in `src/ui/exercises/ExerciseInput.tsx`, and add it to `inputs`:

```ts
'short-answer': ShortAnswerInput,
```

The question, hint, feedback and buttons are the same for every type, so you don't need to add them.

The controls must:

- work with a keyboard, a mouse and touch
- have names that make sense in a screen reader
- not rely on colour or movement alone
- fit a screen 360 pixels wide

## 4. Code outside `snippet`

You can skip this if the exercise has no code, or keeps it unchanged in `snippet`. Otherwise, as with the lines in `reorder-code`:

- `tools/content/highlight.ts` must colour every piece of code shown.
- `collectChecks` in `tools/check-snippets.ts` must list every program to compile.

## 5. Tests

1. **Handler:** add right, wrong and unusual answers to `src/domain/exercises/registry.test.ts`.
2. **Sample:** add an exercise to `tests/samples/units/samples/exercise-types.yaml`. `npm run dev:samples` shows it.
3. **Browser:** add a test to `tests/e2e/exerciseTypes.spec.ts`, including one with the keyboard only. Add the type to `tests/e2e/accessibility.spec.ts` too.
4. **Real course:** `tests/e2e/course.spec.ts` plays every lesson. Teach its `answer` function the new type before a lesson uses it. TypeScript doesn't remind you of this one.

## 6. Documentation

Add the type to the [content schema](../content/schema.md#exercise-types), the table in [writing style](../content/writing-lessons.md#exercises) and the table in [checking answers](../architecture/evaluation.md#how-each-type-is-checked). Update the number of types in the [current limitations](../limitations.md) too.

The schema page needs a YAML example of every type, in the same order as `exerciseSchema`. `npm test` fails without it.

Saved progress needs no change, because Ippo saves only whether an answer was right.
