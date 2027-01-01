# Current limitations

Ippo is in early development. This is what to expect for now.

- **Progress lives in one browser.** Clearing its data deletes your progress, and nothing syncs. You can export a backup and import it on another device, where the two histories are combined.
- **Ippo doesn't run your code.** Exercises are checked against the answers in the lesson, so a correct but unexpected answer can be marked wrong.
- **The lessons are drafts.** The compiler confirms that the Rust examples do what they say. Nobody but the author has reviewed the teaching yet, and the app says so.
- **Comparisons cover only Kotlin**, and no compiler checks their code.
- **There are only four courses so far,** Rust, AI basics, Electricity basics and Electronics basics. AI basics has one unit, about how models learn. It doesn't explain chatbots in depth yet. Electricity basics has three units. It explains how the wiring in a home protects you, with European values, but it isn't a guide to doing electrical work. Electronics basics has three units, from simple parts to digital logic. It doesn't teach how to solder, or how to program a microcontroller.
- **Courses that aren't about programming have fewer kinds of exercise.** They can't have code, and three of the nine exercise types need it.
- **Images are drawings only.** Lessons can have SVG drawings, but no photos. Only the electricity and electronics courses have some so far.
- **Only part of Ippo is translated.** The app and the AI basics course are also in European Portuguese, drafted by an AI model and not yet reviewed by a fluent speaker. Other lessons, and the words in drawings, appear in English.
- **Starting a course needs a connection,** and so does changing the language of its lessons. After that, they work offline, until an update of Ippo needs a connection once to download them again.
- **Not tried yet:** listening with a screen reader. The automated accessibility tests pass.

If something else gets in your way, [report it](https://github.com/tvcsantos/ippo/issues/new?template=bug.yml).
