# Add a lesson

Lessons are text files in [YAML](https://learnxinyminutes.com/yaml/). To add one you only edit files in `content/`, never the app. This page goes through it from start to finish, with a small lesson about shadowing in Rust.

You need the project [running on your computer](../get-started.md#set-up-the-project). To add a question or a drawing to a lesson that exists, see [Add to a lesson](./extend-lesson.md).

## The files

| File                                      | Contains                                     |
| ----------------------------------------- | -------------------------------------------- |
| `content/rust/course.yaml`                | The units in order, and the placement quiz   |
| `content/rust/concepts.yaml`              | Every concept, and the concepts it builds on |
| `content/rust/units/<unit>/unit.yaml`     | The lessons in order                         |
| `content/rust/units/<unit>/<lesson>.yaml` | One lesson, named after its `id`             |
| `content/rust/images/<name>.svg`          | Drawings, if the course has any              |

A course can also have [translations](./translate.md), in a folder of their own. You only need to write in English.

::: tip IDs can change until version 1.0
Learners' saved progress refers to the `id` of lessons, steps and concepts. If you change one, learners start that part again. Change it everywhere it's used, including translations. `npm run check:content` finds what you missed.
:::

## 1. Add its concept

A concept is one thing to learn, with its own level and reviews. Add it to `concepts.yaml`, with what a learner must know first:

```yaml
- id: shadowing
  name: Shadowing
  summary: A new variable can take over a name that is already in use.
  prerequisites: [variables]
```

## 2. List the lesson

Add its `id` to the unit's `unit.yaml`, after the lessons it builds on:

```yaml
id: foundations
title: Foundations
summary: Learn the building blocks of every Rust program.
lessons:
  - variables
  - shadowing
```

To start a new unit, create a folder with its own `unit.yaml`, and add the unit to `course.yaml`.

## 3. Write the lesson

Create `shadowing.yaml` in the unit's folder. This is a complete, small lesson that you can copy:

```yaml
id: shadowing
title: Shadowing
summary: Reuse a name for a new value.
minutes: 4
concepts: [shadowing]
review: unreviewed

steps:
  - id: reuse-a-name
    type: explanation
    title: One name, two variables
    body: |
      Sometimes you change a value and don't need the old one any more. Inventing a second name for it would be clumsy.

      With another `let`, you can use the same name again. The new variable hides the old one. This is called **shadowing**.
    snippet:
      code: |
        fn main() {
            let steps = 5;
            let steps = steps + 1;
            println!("{steps}");
        }
      expect: { output: '6' }
    variants:
      experienced:
        title: Shadowing creates a new binding
        body: |
          A second `let` creates a new variable with the same name. It isn't reassignment, so no `mut` is needed and the type can change.

  - id: follow-the-name
    type: predict-output
    concepts: [shadowing]
    difficulty: 1
    prompt: What does this program print?
    snippet:
      code: |
        fn main() {
            let tea = "green";
            let tea = "black";
            println!("{tea} tea");
        }
      expect: { output: black tea }
    hint: Which `tea` was created last?
    explanation: The second `let` hides the first `tea`, so `println!` finds the newer one.
    explainedBy: reuse-a-name
```

Every program says what the compiler must do with it: `output` for one that runs, `error` with a code such as `E0382` for one that must not compile, or `compiles: true`.

Put text in quotes if it starts with a backtick or contains a colon followed by a space. Quote it only once, or learners see the quote marks.

[Writing style](./writing-lessons.md) explains what makes a good lesson, and the [content schema](./schema.md) lists every field.

## 4. Check it

```bash
npm run check:content
npm run check:snippets
npm run dev
```

- The first finds mistakes in the structure, and names the file and step.
- The second runs every Rust example, so it needs [Rust](https://rustup.rs). Without it, skip this step. GitHub runs it for your pull request.
- The third opens the app. Play the lesson in all four modes, which you can change in Settings. If the lesson builds on others, open it from the path anyway.

## 5. Send it

Leave `review: unreviewed`. Someone else changes it after [reviewing the lesson](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md#review-a-lesson-without-coding).

Then run `npm run format`, and open a pull request. The [contributing guide](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md) says what to write in it, and what you agree to.
