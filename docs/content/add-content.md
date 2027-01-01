# Add content

Lessons are text files in [YAML](https://learnxinyminutes.com/yaml/). To add one you only edit files in `content/`, never the app.

You need the project running on your computer. See the setup in the [README](https://github.com/tvcsantos/ippo#development).

## The files

| File                                      | Contains                                     |
| ----------------------------------------- | -------------------------------------------- |
| `content/rust/course.yaml`                | The units in order, and the placement quiz   |
| `content/rust/concepts.yaml`              | Every concept, and the concepts it builds on |
| `content/rust/units/<unit>/unit.yaml`     | The lessons in order                         |
| `content/rust/units/<unit>/<lesson>.yaml` | One lesson, named after its `id`             |
| `content/rust/images/<name>.svg`          | Drawings, if the course has any              |

A course can also have [translations](./translate), in a folder of their own. You only need to write in English.

::: tip IDs can change until version 1.0
Learners' saved progress refers to the `id` of lessons, steps and concepts. If you change one, learners start that part again. Change it everywhere it's used, including translations. `npm run check:content` finds what you missed.
:::

## Add a lesson

### 1. Add its concept

A concept is one thing to learn, with its own level and reviews. Add it to `concepts.yaml`, with what a learner must know first:

```yaml
- id: shadowing
  name: Shadowing
  summary: A new variable can take over a name that is already in use.
  prerequisites: [variables]
```

### 2. List the lesson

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

### 3. Write the lesson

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

[Writing style](./writing-lessons) explains what makes a good lesson, and the [content schema](./schema) lists every field.

### 4. Check it

```bash
npm run check:content
npm run check:snippets
npm run dev
```

- The first finds mistakes in the structure, and names the file and step.
- The second runs every Rust example, so it needs [Rust](https://rustup.rs). Without it, skip this step. GitHub runs it for your pull request.
- The third opens the app. Play the lesson in all four modes, which you can change in Settings. If the lesson builds on others, open it from the path anyway.

Leave `review: unreviewed`. Someone else changes it after [reviewing the lesson](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md#review-a-lesson-without-coding).

## Add an exercise

Add a step to an existing lesson. Its `id` must be new within that lesson, and its `concepts` must be among the lesson's own.

```yaml
- id: is-it-a-change
  type: true-false
  concepts: [shadowing]
  difficulty: 2
  prompt: A second `let` with the same name changes the value of the first variable.
  answer: false
  feedback: Think about how many variables there are.
  hint: What does `let` always do?
  explanation: '`let` always creates a variable. The first one keeps its value, but its name now refers to the new one.'
  explainedBy: reuse-a-name
```

- `explainedBy` names the explanation in the same lesson that teaches it. "Remind me" opens it in reviews and in the Refresher mode.
- `difficulty` goes from 1 to 3. Reviews use it to choose exercises that suit the learner's level.
- Exercises also appear in reviews, away from the lesson, so the question must make sense on its own.

The schema has [an example of every type](./schema#exercise-types).

To put an exercise in the placement quiz, add `lesson-id/step-id` to `placement` in `course.yaml`. Keep the order of the lessons, because the quiz [leaves out questions](../architecture/learning-rules#placement-quiz) that build on several wrong answers. If learners may know a later topic without the earlier ones, put its questions first. Cover each concept that no later question builds on, or learners can't skip its lesson.

## Add an image

Explanations and exercises can have one drawing each. Save it as an SVG file in the course's `images` folder, such as `content/electricity/images/open-switch.svg`, and name it in the step:

```yaml
image:
  file: open-switch.svg
  alt: A battery and a bulb joined by two wires. An open switch leaves a gap, and the bulb is off.
  caption: An open switch breaks the loop.
```

- `alt` says what the drawing shows, for people who can't see it. It's required. On an exercise, it mustn't give the answer away.
- `caption` is optional, and appears under the drawing.
- Draw for a narrow phone. With a `viewBox` about 320 wide, text of size 14 stays readable.
- Don't rely on colour alone to tell things apart. Add a label or another shape.

The drawing becomes part of the page, so that it follows the light or dark theme and works offline. That's why only some SVG is allowed:

- **Shapes and text:** `g`, `path`, `line`, `polyline`, `polygon`, `rect`, `circle`, `ellipse`, `text` and `tspan`, inside one `svg` with a `viewBox` that starts with `0 0`. Words go inside `text`.
- **Attributes:** position, size, colour, line style, `font-size`, `font-weight`, `text-anchor`, `opacity` and `transform`, in double quotes. `tools/content/images.ts` lists them all.
- **Colours:** `none`, `currentColor` for the colour of the text, or a colour from the app, such as `var(--accent, #2d4b96)`. The part after the comma is only used when you open the file outside Ippo. `src/domain/content/images.ts` lists them all.
- **Not allowed:** scripts, styles, IDs, links, comments and `&`.

Drawing programs often add things that aren't allowed. `npm run check:content` names the first one it finds. Photos and other formats aren't supported.

## Add a comparison

Comparisons help people who know another programming language. They can go on any step, under the ID of that language:

```yaml
comparisons:
  kotlin:
    body: Kotlin allows this only in a nested scope, and warns about it. In Rust it's normal, even on the next line.
    code: |
      val steps = 5
      // val steps = steps + 1 // Not allowed in the same scope
```

- `body` is required and `code` is optional.
- On an exercise, the comparison appears only after the answer.
- Say what's different, not only what's similar. That's where people make mistakes.
- **No compiler checks this code**, so run it yourself.

These languages are available: `kotlin`, `java`, `python`, `javascript`, `typescript`, `swift`, `go` and `cpp`. To add another, add it to `src/domain/content/languages.ts` with an ID that [Shiki](https://shiki.style/languages) knows, because Shiki colours the code.

Learners can choose any language in the list. With one that has no comparisons, they get the standard explanations.

## Add a course

A course can be about any subject. This is the one kind of content that also needs small changes to the project. Please [suggest it](https://github.com/tvcsantos/ippo/issues/new?template=new-content.yml) first, because a course is a lot of work and needs reviewers.

1. **Create the folder**, such as `content/go`, with `course.yaml`, `concepts.yaml` and at least one unit.

   ```yaml
   formatVersion: 1
   id: go
   name: Go
   summary: A small language for fast and reliable services.
   codeLanguage: go
   units: [foundations]
   ```

   `codeLanguage` is a name that [Shiki](https://shiki.style/languages) knows. Leave it out if the course isn't about programming. `tests/general` is a small example of such a course, and the [schema](./schema#course) says what it can contain.

2. **Try it on its own** with `CONTENT_DIR=content/go npm run dev`.
3. **Add it to the app** in `vite.config.ts`, after the other courses:

   ```ts
   contentPlugin(
     process.env.CONTENT_DIR
       ? [process.env.CONTENT_DIR]
       : [
           'content/rust',
           'content/ai',
           'content/electricity',
           'content/electronics',
           'content/go',
         ],
   ),
   ```

4. **Check its structure:** add `content/go` to `check:content` in `package.json`, and to the list in `tests/e2e/course.spec.ts`, which plays every lesson.
5. **Check its examples,** if it's about programming. `tools/check-snippets.ts` only knows the Rust compiler, so don't add the new folder to `check:snippets` yet. Write a function like `checkRust` for the new language, choose it by the course's `id`, and install a pinned version of the compiler in `.github/workflows/checks.yml`.
6. **Mention it** where the courses are listed: `README.md`, `CONTRIBUTING.md` and `docs/limitations.md`.

The app then lists the course in its catalogue, with separate settings and progress.
