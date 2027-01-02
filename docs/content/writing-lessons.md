# Writing style

How to write a lesson that fits the others. [Add a lesson](./add-lesson.md) covers the files.

## Before you write

- One lesson teaches **one idea** and takes 4 to 8 minutes.
- Use only what earlier lessons have explained. If you need something new, explain it in the same sentence.
- Get the idea across first, then name it. Learners remember "hands the value over" before they remember "move".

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
| `scratch`     | The main text. Write it for someone who is new to the subject.        |
| `experienced` | The `experienced` variant: shorter, more precise, with the real terms |
| `transition`  | The same as `experienced`, plus comparisons with a language they know |
| `refresher`   | Only the exercises. The explanation opens on request.                 |

- Give every explanation an `experienced` variant, unless the main text suits everyone.
- Use `modes` to keep a step out of the others, for example a hard exercise that beginners shouldn't get.
- Comparisons are extras. The lesson must make sense without them.

Courses that aren't about programming don't have the `transition` mode.

Here is the same idea in both versions, shortened from the Rust lesson "Moves":

> **Main text:** A value can only have one owner at a time. So what happens when you assign it to a second variable? Rust **moves** it. Think of handing someone a book: they have it now, and you don't.

> **`experienced`:** Assigning a `String` transfers ownership. Only the small handle is copied (pointer, length and capacity), not the text on the heap.

The first starts from a question and something familiar. The second goes straight to what a programmer would ask: what is copied, and what does it cost?

## Text

- Use short sentences, everyday words and British spelling. Speak to the learner as "you".
- Explain **why** a rule exists, not only what it is.
- Use small, concrete examples, such as tea, steps and cities. Avoid `foo` and `bar`.
- Never call something "easy", "simple" or "obvious". It doesn't help someone who is stuck.
- Use `**bold**` for a new term, once, and backticks for code. Start each line with `- ` for a short list. Links and other Markdown don't work in lessons.
- Add an [image](./extend-lesson.md#add-an-image) when a drawing explains something faster than words. The text must still make sense without it.

## Exercises

| Type              | Good for                                    |
| ----------------- | ------------------------------------------- |
| `multiple-choice` | Why something fails, or what happens        |
| `multiple-answer` | Sorting things into two groups              |
| `true-false`      | One common misunderstanding                 |
| `fill-code`       | Recalling a keyword, a type or a short call |
| `predict-output`  | Following a program step by step            |
| `reorder-code`    | When the order of the lines matters         |
| `match-pairs`     | Telling similar things apart                |
| `fill-text`       | Recalling a word, or working out a number   |
| `order-items`     | Steps that must happen in a certain order   |

The three about code, `fill-code`, `predict-output` and `reorder-code`, are only for programming courses. The others suit every course.

- **Wrong options** should be mistakes that real learners make.
- **Feedback** says where to look again, without giving the answer away.
- **A hint** helps with the thinking. It never contains the answer.
- **The explanation** appears after the answer, and says why it's right.
- **Fill-in answers** list every form that a careful learner might write.

### An example

This program is also from "Moves". The question is what happens when you try to build and run it:

```rust
fn main() {
    let city = String::from("Kyoto");
    let trip = city;
    println!("{city}");
}
```

It doesn't compile, because the text has moved to `trip`.

| Part         | Doesn't help                          | Helps                                                                             |
| ------------ | ------------------------------------- | --------------------------------------------------------------------------------- |
| Wrong option | It prints `Paris`                     | It prints `Kyoto`                                                                 |
| Feedback     | Wrong, it doesn't compile.            | Look at which variable is printed. Who owns the text by then?                     |
| Hint         | Think about compiler errors.          | Check who owns the text when `println!` needs it.                                 |
| Explanation  | The right answer is the third option. | `let trip = city;` moves the text to `trip`. Using `city` afterwards is an error. |

Nobody would choose `Paris`, but `Kyoto` is what most other languages would print. The feedback and the hint in the middle column give the answer away, and the explanation there teaches nothing.
