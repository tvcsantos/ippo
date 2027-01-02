# Current limitations

Ippo is in early development. This is what to expect for now.

## Your progress

- **It lives in one browser.** Clearing its data deletes your progress, and nothing syncs. You can export a backup and import it on another device, where the two histories are combined.
- **Starting a course needs a connection,** and so does changing the language of its lessons. After that, they work offline, until an update of Ippo needs a connection once to download them again.

## Lessons

- **They are drafts.** The compiler confirms that the Rust examples do what they say. Nobody but the author has reviewed the teaching yet, and the app says so.
- **The translation is a draft too.** The app and all four courses are also in European Portuguese, drafted by an AI model and not yet reviewed by a fluent speaker. Code, and technical terms such as "ownership", stay in English.
- **Comparisons cover only Kotlin**, and no compiler checks their code.
- **Images are drawings only.** Lessons can have SVG drawings, but no photos. Only the electricity and electronics courses have some so far.

There are four courses, and none covers its whole subject:

| Course             | Covers                                                                  | Doesn't cover                                |
| ------------------ | ----------------------------------------------------------------------- | -------------------------------------------- |
| Rust               | The basics, ownership, traits, closures and iterators                   | Lifetimes, modules, threads and async code   |
| AI basics          | How models learn from examples                                          | How chatbots work, in any depth              |
| Electricity basics | Circuits, AC and DC, and how the wiring in a European home protects you | How to do electrical work yourself           |
| Electronics basics | Simple parts, transistors and digital logic                             | Soldering, and programming a microcontroller |

## Exercises

- **Ippo doesn't run your code.** Exercises are checked against the answers in the lesson, so a correct but unexpected answer can be marked wrong.
- **Courses that aren't about programming have fewer kinds of exercise.** They can't have code, and three of the nine exercise types need it.

## Accessibility

- **Nobody has tried Ippo with a screen reader yet.** The automated accessibility tests pass, but they can't tell whether it's pleasant to listen to.

If something else gets in your way, [report it](https://github.com/tvcsantos/ippo/issues/new?template=bug.yml).
