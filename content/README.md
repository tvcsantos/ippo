# Writing lessons

Each language has a folder here. This guide explains how to write a lesson that fits the others. You don't need to know how the app works.

## Before you write

- One lesson teaches **one idea** and takes 4 to 8 minutes.
- Use only what earlier lessons have explained. If you need something new, explain it in the same sentence.
- Get the idea across first, then name it. Learners remember "hands the value over" before they remember "move".

## Files

| File                              | Contains                                     |
| --------------------------------- | -------------------------------------------- |
| `rust/language.yaml`              | The units in order, and the placement quiz   |
| `rust/concepts.yaml`              | Every concept, and the concepts it builds on |
| `rust/units/<unit>/unit.yaml`     | The lessons in order                         |
| `rust/units/<unit>/<lesson>.yaml` | One lesson, named after its `id`             |

**Never rename an `id` once it is published.** Learners' saved progress refers to it.

## How a lesson is built

1. A short explanation with an example that works.
2. Two or three exercises on it, starting with an easy one.
3. A second explanation that goes one step further, or shows what goes wrong.
4. More exercises. The last one can be harder.

Aim for 2 or 3 explanations and 5 to 7 exercises, with at least three different types. End each unit with a checkpoint: exercises only, mixing the unit's concepts.

## The four modes

Learners share one lesson, and see a version of it that suits them.

| Mode          | What they see                                                         |
| ------------- | --------------------------------------------------------------------- |
| `scratch`     | The main text. Write it for someone who has never programmed.         |
| `experienced` | The `experienced` variant: shorter, more precise, with the real terms |
| `transition`  | The same as `experienced`, plus comparisons with a language they know |
| `refresher`   | Only the exercises. The explanation opens on request.                 |

- Give every explanation an `experienced` variant, unless the main text suits everyone.
- Use `modes` to keep a step out of the others, for example a hard exercise that beginners shouldn't get.
- Comparisons are extras. The lesson must make sense without them.

## Writing style

- Use short sentences, everyday words and British spelling. Speak to the learner as "you".
- Explain **why** a rule exists, not only what it is.
- Use small, concrete examples, such as tea, steps and cities. Avoid `foo` and `bar`.
- Never call something "easy", "simple" or "obvious". It doesn't help someone who is stuck.
- Use `**bold**` for a new term, once, and backticks for code.

## Writing exercises

| Type              | Good for                                    |
| ----------------- | ------------------------------------------- |
| `multiple-choice` | Why something fails, or what happens        |
| `multiple-answer` | Sorting things into two groups              |
| `true-false`      | One common misunderstanding                 |
| `fill-code`       | Recalling a keyword, a type or a short call |
| `predict-output`  | Following a program step by step            |
| `reorder-code`    | When the order of the lines matters         |
| `match-pairs`     | Telling similar things apart                |

- **Wrong options** should be mistakes that real learners make.
- **Feedback** says where to look again, without giving the answer away.
- **A hint** helps with the thinking. It never contains the answer.
- **The explanation** appears after the answer, and says why it's right.
- **Fill-in answers** list every form that a careful learner might write.
- **`explainedBy`** names the explanation that teaches the exercise, so that "Remind me" can show it.

The exact fields are defined in `src/domain/content/schema.ts`.

## Template

```yaml
id: my-lesson
title: My lesson
summary: Say what the learner will be able to do.
minutes: 5
concepts: [my-concept]
review: unreviewed

steps:
  - id: first-idea
    type: explanation
    title: The idea in a few words
    body: |
      Start with the problem that this solves.

      Then show the solution, and name it: a **new term**.
    snippet:
      code: |
        fn main() {
            println!("tea");
        }
      expect: { output: tea }
    variants:
      experienced:
        title: The precise term
        body: |
          A shorter version with the real terminology.

  - id: first-exercise
    type: predict-output
    concepts: [my-concept]
    difficulty: 1
    prompt: What does this program print?
    snippet:
      code: |
        fn main() {
            println!("small steps");
        }
      expect: { output: small steps }
    hint: Look at the text between the quotes.
    explanation: '`println!` shows the text exactly as it is written.'
    explainedBy: first-idea
```

Every snippet says what the real compiler must do with it: `output` for a program that runs, `error` with the error code for one that must not compile, or `compiles: true`.

Put text in quotes if it starts with a backtick or contains a colon followed by a space.

## Check your work

```bash
npm run check:content
npm run check:snippets
npm run dev
```

The first finds mistakes in the structure, and the second runs every Rust example. Then play the lesson yourself in all four modes. `npm run test:e2e` also completes the whole course in each mode.

New lessons start as `review: unreviewed`, and the app tells learners so. Someone other than the author changes this to `reviewed` after checking that the lesson is correct and clear.
