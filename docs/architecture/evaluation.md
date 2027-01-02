# Checking answers

Ippo compares an answer with the ones in the lesson. **It never runs a learner's code.** The Rust compiler is only used on lesson code, while developing.

## Handlers

Each exercise type has a handler in `src/domain/exercises/registry.ts`, made of four small functions:

| Function        | Returns                                                    |
| --------------- | ---------------------------------------------------------- |
| `initialAnswer` | The answer before the learner does anything                |
| `isAnswered`    | Whether there is enough to check, which enables the button |
| `evaluate`      | Whether it's correct, and feedback if it isn't             |
| `solution`      | The answer for "Show answer"                               |

Handlers don't know about the interface, and don't save anything. The controls for each type are in `src/ui/exercises/`.

## How each type is checked

| Type              | Correct when                                    | Feedback after a mistake                               |
| ----------------- | ----------------------------------------------- | ------------------------------------------------------ |
| `multiple-choice` | The right option is chosen                      | From the chosen option                                 |
| `multiple-answer` | Exactly the right options are chosen            | From the first wrong option, or "something is missing" |
| `true-false`      | The choice matches                              | From the exercise                                      |
| `fill-code`       | Every blank matches one of its accepted answers | General                                                |
| `predict-output`  | The text matches the program's output           | General                                                |
| `reorder-code`    | The order is the usual one or an alternative    | General                                                |
| `match-pairs`     | Every pair is right                             | How many pairs are right                               |
| `fill-text`       | Every blank matches one of its accepted answers | From the exercise                                      |
| `order-items`     | The order is the usual one or an alternative    | How many are in the right place                        |

"General" means: "Look at the code once more, or use the hint if you're stuck."

## Spaces and line breaks

- **Code:** spaces only matter between two words. `vec![1, 2]` and `vec![ 1,2 ]` are the same, but `let x` and `letx` aren't.
- **Output:** spaces at the end of a line, and blank lines at the start and end, are ignored. Everything else must match, including capital letters.
- **Words:** capital letters, extra spaces and a full stop at the end are ignored. Spelling must match.
- **Numbers:** `2.5` and `2,5` are the same, and so are `1000`, `1,000` and `1.000`. If a number could be read in two ways, either may be right.

See `src/domain/exercises/normalise.ts`.

## Attempts and help

After a wrong answer, the learner can try again or ask for the answer. The feedback never gives the answer away. A hint or "Remind me" marks later attempts as assisted. [Learning rules](./learning-rules.md) explains how this affects levels and XP.

In the placement quiz, each question has one attempt, with no help or feedback.
