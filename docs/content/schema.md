# Content schema

Every field in the lesson files. `src/domain/content/schema.ts` defines them, and `npm run check:content` checks them.

Unknown fields are errors, so a typing mistake can't go unnoticed.

This page is for looking things up. If you're writing your first lesson, start with [Add a lesson](./add-lesson.md), which has a complete one to copy.

## Common values

- **ID:** lowercase words joined by hyphens, such as `use-after-move`.
- **Text:** can't be empty. `` `code` `` and `**bold**` work. In longer texts, such as `body` and `explanation`, an empty line starts a new paragraph, and lines that start with `- ` make a list.
- **Mode:** `scratch`, `experienced`, `transition` or `refresher`.

## Course

`course.yaml`

| Field           | Required | Meaning                                                     |
| --------------- | -------- | ----------------------------------------------------------- |
| `formatVersion` | Yes      | Always `1`                                                  |
| `id`            | Yes      | Different from every other course                           |
| `name`          | Yes      | Shown to learners                                           |
| `summary`       | Yes      | One sentence for the catalogue                              |
| `codeLanguage`  | No       | The language of the code, such as `rust`, by its Shiki name |
| `units`         | Yes      | Unit IDs in order                                           |
| `placement`     | No       | Exercises for the placement quiz, as `lesson-id/step-id`    |

Leave out `codeLanguage` if the course isn't about programming. The app then describes the modes in general words and doesn't offer `transition`. Such a course can't have snippets or comparisons, so `fill-code`, `predict-output` and `reorder-code` aren't available. Use `fill-text` and `order-items` instead.

## Concepts

`concepts.yaml` is a list.

| Field           | Required | Meaning                       |
| --------------- | -------- | ----------------------------- |
| `id`            | Yes      | Unique in the course          |
| `name`          | Yes      | Shown in practice and profile |
| `summary`       | Yes      | One sentence                  |
| `prerequisites` | No       | Concepts to learn first       |

## Unit

`units/<unit>/unit.yaml`

| Field     | Required | Meaning                                |
| --------- | -------- | -------------------------------------- |
| `id`      | Yes      | The same as the folder's name          |
| `title`   | Yes      | Shown on the path                      |
| `summary` | Yes      | One sentence                           |
| `lessons` | Yes      | Lesson IDs in order, one file for each |

## Lesson

`units/<unit>/<lesson>.yaml`

| Field      | Required | Meaning                                               |
| ---------- | -------- | ----------------------------------------------------- |
| `id`       | Yes      | The same as the file's name, and unique in the course |
| `title`    | Yes      | Shown on the path                                     |
| `summary`  | Yes      | What the learner will be able to do                   |
| `minutes`  | Yes      | From 3 to 10                                          |
| `concepts` | Yes      | Every concept used by its exercises                   |
| `review`   | Yes      | `unreviewed` or `reviewed`                            |
| `steps`    | Yes      | Explanations and exercises in order                   |

## Every step

| Field         | Required | Meaning                                                    |
| ------------- | -------- | ---------------------------------------------------------- |
| `id`          | Yes      | Unique in the lesson                                       |
| `type`        | Yes      | `explanation` or an [exercise type](#exercise-types)       |
| `modes`       | No       | Modes that include the step. All of them if left out       |
| `comparisons` | No       | Notes by language ID, each with `body` and optional `code` |

## Snippet

A program, and what the real compiler must do with it.

| Field    | Meaning                                                               |
| -------- | --------------------------------------------------------------------- |
| `code`   | A complete program, including `fn main()` in Rust                     |
| `expect` | One of `{ output: text }`, `{ error: E0382 }` or `{ compiles: true }` |

`error` means the program must fail to compile with exactly that code.

## Image

A drawing for an explanation or an exercise. [Add an image](./extend-lesson.md#add-an-image) says what the file can contain.

| Field     | Required | Meaning                                                 |
| --------- | -------- | ------------------------------------------------------- |
| `file`    | Yes      | An SVG file in `images`, named like an ID: `a-bulb.svg` |
| `alt`     | Yes      | What the drawing shows, for learners who can't see it   |
| `caption` | No       | A short text under the drawing                          |

## Explanation

| Field      | Required | Meaning                                                         |
| ---------- | -------- | --------------------------------------------------------------- |
| `title`    | Yes      | The idea in a few words                                         |
| `body`     | Yes      | The text                                                        |
| `image`    | No       | An [image](#image)                                              |
| `snippet`  | No       | An example                                                      |
| `variants` | No       | A different `title`, `body`, `image` or `snippet` for each mode |

A variant only needs the fields that change. A mode without its own variant uses `experienced`, except `scratch`, which uses the main text.

## Every exercise

| Field         | Required | Meaning                                                 |
| ------------- | -------- | ------------------------------------------------------- |
| `concepts`    | Yes      | What it tests. The lesson must list these too           |
| `difficulty`  | Yes      | From 1 to 3                                             |
| `prompt`      | Yes      | The question                                            |
| `image`       | No       | An [image](#image) between the question and the answers |
| `hint`        | Yes      | Help with the thinking, on request                      |
| `explanation` | Yes      | Why the answer is right, shown afterwards               |
| `explainedBy` | No       | The explanation in this lesson that teaches it          |

## Exercise types

### `multiple-choice`

One right option. `snippet` is optional. Every wrong option needs `feedback`.

```yaml
- id: which-keyword
  type: multiple-choice
  concepts: [variables]
  difficulty: 1
  prompt: Which keyword creates a variable?
  options:
    - id: let
      text: '`let`'
    - id: fn
      text: '`fn`'
      feedback: This one creates a function.
  answer: let
  hint: You write it before the name.
  explanation: '`let` creates a variable and gives it a value.'
```

### `multiple-answer`

One or more right options, listed in `answers`. Otherwise like `multiple-choice`.

```yaml
- id: whole-numbers
  type: multiple-answer
  concepts: [primitive-types]
  difficulty: 1
  prompt: Which of these are whole number types?
  options:
    - id: i32
      text: '`i32`'
    - id: u8
      text: '`u8`'
    - id: f64
      text: '`f64`'
      feedback: The `f` tells you what kind of number `f64` holds.
  answers: [i32, u8]
  hint: Look at the first letter of each type.
  explanation: '`i` and `u` are whole numbers, with and without a sign. `f` means a number with decimals.'
```

### `true-false`

The prompt is a statement. `answer` is `true` or `false`, and `feedback` appears after a wrong answer. `snippet` is optional.

```yaml
- id: let-is-fixed
  type: true-false
  concepts: [mutability]
  difficulty: 1
  prompt: You can give a variable a new value even without `mut`.
  answer: false
  feedback: Think about what `mut` is for.
  hint: Rust protects values from accidental changes.
  explanation: Without `mut`, the variable keeps its first value.
```

### `fill-code`

The snippet has a `[[blank-id]]` for each blank, exactly once. Each one needs a `label` for screen readers, and every answer to `accept`. The first is shown as the solution.

```yaml
- id: make-it-change
  type: fill-code
  concepts: [mutability]
  difficulty: 1
  prompt: Complete the code so that `steps` can change.
  snippet:
    code: |
      fn main() {
          let [[keyword]] steps = 1;
          steps += 1;
          println!("{steps}");
      }
    expect: { output: '2' }
  blanks:
    keyword:
      label: Keyword before steps
      accept: [mut]
  hint: It's short for "mutable".
  explanation: '`mut` allows the value to change.'
```

The compiler check tries every accepted answer, so each must give the expected result.

### `predict-output`

The answer is the snippet's `output`. The learner gets as many lines as the output has.

```yaml
- id: count-the-steps
  type: predict-output
  concepts: [functions]
  difficulty: 1
  prompt: What does this program print?
  snippet:
    code: |
      fn double(steps: i32) -> i32 {
          steps * 2
      }

      fn main() {
          println!("{}", double(4));
      }
    expect: { output: '8' }
  hint: Put 4 in the place of `steps`.
  explanation: '`double(4)` returns `4 * 2`, which is 8.'
```

### `reorder-code`

From 3 to 5 `blocks`, listed in the right order. The snippet has a line with only `[[blocks]]`, indented as the blocks should be. `start` is the order shown first.

```yaml
- id: order-the-steps
  type: reorder-code
  concepts: [mutability]
  difficulty: 2
  prompt: Put the lines in order so that the program prints `3`.
  snippet:
    code: |
      fn main() {
          [[blocks]]
      }
    expect: { output: '3' }
  blocks:
    - id: create
      code: let mut steps = 1;
    - id: add
      code: steps += 2;
    - id: print
      code: println!("{steps}");
  start: [print, add, create]
  hint: A variable must exist before you can use it.
  explanation: Create the variable, change it, then print it.
```

If another order also works, list it in `alternatives`, as in `alternatives: [[a, c, b]]`. The compiler check tries every order and tells you which ones are missing.

### `match-pairs`

From 3 to 5 `pairs`. `start` is the order of the right-hand side at first, which must differ from the order of the pairs.

```yaml
- id: match-the-types
  type: match-pairs
  concepts: [primitive-types]
  difficulty: 1
  prompt: Match each value with its type.
  pairs:
    - id: whole
      left: '`3`'
      right: '`i32`'
    - id: decimal
      left: '`3.5`'
      right: '`f64`'
    - id: truth
      left: '`true`'
      right: '`bool`'
  start: [truth, whole, decimal]
  hint: Start with the value that isn't a number.
  explanation: Rust chooses `i32` for whole numbers and `f64` for decimals, unless you say otherwise.
```

### `fill-text`

Words or numbers to type into a sentence, for any course. `text` has a `[[blank-id]]` for each blank, exactly once, and each needs a `label` for screen readers and every answer to `accept`. The first is shown as the solution. `feedback` appears after a wrong answer.

```yaml
- id: work-out-the-current
  type: fill-text
  concepts: [ohms-law]
  difficulty: 1
  prompt: A 12 V battery is connected to a part with 8 Ω. How large is the current?
  text: The current is [[amps]] A.
  blanks:
    amps:
      label: Current in amperes
      accept: ['1.5']
  feedback: Multiply your answer by 8. Do you get 12?
  hint: Divide the push by what holds it back.
  explanation: 12 ÷ 8 = 1.5 A.
```

Capital letters and extra spaces don't matter. Write a number in quotes, with a point for decimals and nothing between the thousands, such as `'1500.5'`. Learners can type it in other ways, such as `1500,5` or `1,500.5`. Put units in the sentence, not in the blank.

### `order-items`

From 3 to 5 `items` for any course, listed in the right order. `start` is the order shown first. If another order is also right, list it in `alternatives`.

```yaml
- id: order-the-tea
  type: order-items
  concepts: [tea]
  difficulty: 1
  prompt: Put the steps for making tea in order.
  items:
    - id: boil
      text: Boil the water
    - id: pour
      text: Pour it over the tea
    - id: wait
      text: Wait three minutes
  start: [wait, boil, pour]
  hint: What needs hot water?
  explanation: The water must be hot before you pour it, and the tea needs time after that.
```

## Rules across files

The check also reports:

- the same ID used twice, or a reference to something that doesn't exist
- a concept that no lesson teaches
- concepts that depend on each other in a circle
- a lesson that comes before one it builds on
- a lesson file that isn't listed in `unit.yaml`
- an exercise about a concept that its lesson doesn't list
- a lesson without an exercise for one of the course's modes
- a comparison with a language that Ippo doesn't know
- a [translation](./translate.md) with a text that is missing or has no place in the English lesson
- code or a comparison in a course without a `codeLanguage`
- an image that is missing, isn't used, or contains something that isn't allowed
