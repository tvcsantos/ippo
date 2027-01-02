# Add to a lesson

Small additions to a lesson that already exists: an exercise, a drawing, or a comparison with another programming language. Check each one with `npm run check:content`, then play the lesson with `npm run dev`.

## Add an exercise

Add a step to the lesson. Its `id` must be new within that lesson, and its `concepts` must be among the lesson's own.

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

The schema has [an example of every type](./schema.md#exercise-types).

To put an exercise in the placement quiz, add `lesson-id/step-id` to `placement` in `course.yaml`. Keep the order of the lessons, because the quiz [leaves out questions](../architecture/learning-rules.md#placement-quiz) that build on several wrong answers. If learners may know a later topic without the earlier ones, put its questions first. Cover each concept that no later question builds on, or learners can't skip its lesson.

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
