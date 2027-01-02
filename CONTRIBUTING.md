# Contributing to Ippo

Thank you for helping. You don't need to be an expert, and you don't need to write code.

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before taking part. To report a conduct concern privately, follow the [reporting instructions](CODE_OF_CONDUCT.md#reporting-an-issue).

| You'd like to                             | Start here                                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Say whether a lesson is correct and clear | [Review a lesson](#review-a-lesson-without-coding)                                                |
| Report a mistake or a problem             | [Report a problem](#report-a-problem)                                                             |
| Suggest a lesson or a course              | [Fill in the content form](https://github.com/tvcsantos/ippo/issues/new?template=new-content.yml) |
| Write a lesson                            | [Add a lesson](docs/content/add-lesson.md)                                                        |
| Add an exercise, drawing or comparison    | [Add to a lesson](docs/content/extend-lesson.md)                                                  |
| Fix or improve the app                    | [Change the code](#change-the-code)                                                               |
| Translate a lesson or the app             | [Translate](docs/content/translate.md)                                                            |
| Add a new kind of question                | [Add an exercise type](docs/contributing/add-exercise-type.md)                                    |

## Review a lesson without coding

This is the most useful thing you can do. Claude, an AI model, drafted the first lessons. The Rust compiler has checked the Rust examples, but it can't tell whether an explanation is clear, or even true. That needs people.

You only need a browser and a free GitHub account.

### Who can review

- **If you know Rust,** you can spot what's wrong or misleading.
- **If you're learning Rust, or have never programmed,** you can spot what's confusing. Experts can't do this for you.
- **If you know machine learning,** you can check the AI basics course, which no tool can check for you.
- **If you're curious about AI but new to it,** you can tell us where that course loses you.
- **If you know electricity,** for example as an electrician or a physics teacher, you can check the Electricity basics and Electronics basics courses. Their safety advice matters most.
- **If you speak European Portuguese well,** you can check the translations of [Rust](content/rust/translations/pt-PT), [AI basics](content/ai/translations/pt-PT), [Electricity basics](content/electricity/translations/pt-PT) and [Electronics basics](content/electronics/translations/pt-PT). Ippo shows them after you choose the language in Settings.
- **If you know Kotlin,** you can check the comparisons, which no compiler has checked.

### 1. Choose a lesson

[Play the lesson in Ippo](https://tiago.santos.com.pt/ippo/). On the path, you can open any lesson, even if it builds on others. To see how it changes for other learners, choose another mode in Settings.

You can also read everything at once in the lesson's file:

1. Open the [Rust](content/rust/units), [AI basics](content/ai/units), [Electricity basics](content/electricity/units) or [Electronics basics](content/electronics/units) lessons, and choose a unit, then a lesson.
2. Look near the top for `review: unreviewed`.
3. Read the `steps` from top to bottom.

What the words in the file mean:

| In the file                | What the learner sees                                           |
| -------------------------- | --------------------------------------------------------------- |
| `body`                     | The explanation for beginners                                   |
| `variants` → `experienced` | The explanation for people who already know some of the subject |
| `comparisons` → `kotlin`   | An extra note for people who know Kotlin                        |
| `prompt`                   | The question                                                    |
| `answer`, `accept`         | The right answers                                               |
| `feedback`                 | Shown after a wrong answer                                      |
| `hint`                     | Shown on request                                                |
| `explanation`              | Shown after the right answer                                    |

### 2. Ask these questions

**Is it correct?**

- Is every explanation true, including the short version for experienced developers?
- Is the marked answer the only right one? Could a good answer be marked wrong?

**Is it clear?**

- Could you explain the idea in your own words afterwards?
- Is a word used before it's explained?
- Does each example help, or distract?

**Is it fair?**

- Can you answer each question using only this lesson and the ones before it?
- Does the hint help without giving the answer away?
- After a wrong answer, does the feedback tell you where to look?

You don't have to answer all of them. "I got lost at the second explanation" is a useful review.

### 3. Tell us

[Open an issue](https://github.com/tvcsantos/ippo/issues/new) called "Review: " and the name of the lesson. Write:

- **what you know:** for example "I use Rust at work" or "I'm new to programming"
- **what you found:** the step's `id`, what's wrong, and a better version if you have one
- **your verdict:** ready, or needs changes
- **if you suggest new wording:** that you agree to the [contributor agreement](CONTRIBUTOR_AGREEMENT.md)

If you found nothing wrong, please say so. That counts too.

### When a lesson becomes reviewed

A lesson changes to `review: reviewed` when someone who knows the subject, and didn't write it, has found it correct, and the problems that were raised are fixed. Ippo then stops labelling it "Not yet reviewed by the community".

## Fix a small mistake on GitHub

You can correct text without installing anything:

1. Open the file on GitHub and choose the pencil, **Edit this file**. GitHub makes your own copy of the project if needed.
2. Make the change. Leave every `id` as it is, because other files can refer to it.
3. Choose **Commit changes**, then **Propose changes**, and create the pull request.

The checks run on GitHub. If one fails, open it to see what's wrong, or ask for help in the pull request.

## Report a problem

- **In a lesson:** choose **Report a problem** under any step in the app. It opens a form that says where you were. You can also [open the form yourself](https://github.com/tvcsantos/ippo/issues/new?template=lesson-mistake.yml).
- **In the app:** [fill in the bug form](https://github.com/tvcsantos/ippo/issues/new?template=bug.yml).

Issues are public. Don't attach a backup file, because it contains your learning history.

## Change the code

1. For anything bigger than a small fix, open an issue first, so that nobody does work that doesn't fit.
2. Follow the [development setup](README.md#development), and read the [architecture overview](docs/architecture/overview.md). `npm run docs:dev` opens the whole guide.
3. Make the change, with a test for new behaviour.
4. Run `npm run format`, then `npm run check`. The [development guide](docs/contributing/development.md#run-every-check) says what it needs.
5. Open a pull request that says what changes for the learner, and why. Mention any checks you couldn't run.

The [plan](PLAN.md), [tasks](TASKS.md) and [product requirements](PRD.md) explain where Ippo is going.

Some rules keep Ippo what it is:

- **The core app works on its own.** Starting to learn never needs a server, an account or a payment. Extras can need them, including paid ones, as long as they stay optional.
- **Nothing leaves the device unless the learner asks.** No tracking, and no requests to other sites. Anything that sends data, such as a future sync, must be optional and off by default.
- **A learner's code is never executed.**
- **Rules live in `src/domain`,** without React, storage or the clock.
- **Everything works** with a keyboard, a screen reader, touch, and a screen 360 pixels wide.
- **Until version 1.0, IDs and the format of saved progress can change.** Say so in the commit message, because learners can lose progress. See [changing the format](docs/architecture/progress.md#changing-the-format).

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org), such as:

```text
feat: add a lesson about shadowing
fix: accept a trailing semicolon in the moves lesson
docs: explain how to review a lesson
```

## Licences

Ippo is shared under [CC BY-SA 4.0](content/LICENSE) for the lessons in `content/`, and [MIT](LICENSE) for everything else. The [name and artwork](TRADEMARKS.md) are kept apart.

Before we can include your work, you need to agree to the [contributor agreement](CONTRIBUTOR_AGREEMENT.md). You keep your copyright. You also let the project use your work under other terms, including in paid versions. Ippo has no paid version today, but one may come, and we'd rather you knew that before you help.
