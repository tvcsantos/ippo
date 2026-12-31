# Current limitations

Ippo is in early development. This is what to expect for now.

- **Progress lives in one browser.** Clearing its data deletes your progress, and nothing syncs. You can export a backup and import it on another device, where the two histories are combined.
- **Ippo doesn't run your code.** Exercises are checked against the answers in the lesson, so a correct but unexpected answer can be marked wrong.
- **The lessons are drafts.** The compiler confirms that the Rust examples do what they say. Nobody but the author has reviewed the teaching yet, and the app says so.
- **Comparisons cover only Kotlin**, and no compiler checks their code.
- **Rust is the only course so far.** Courses on other subjects work, but nobody has written one yet. They can't have code, and three of the seven exercise types need it.
- **The app and lessons are only in English.**
- **Not tried yet:** listening with a screen reader. The automated accessibility tests pass.

If something else gets in your way, [report it](https://github.com/tvcsantos/ippo/issues/new?template=bug.yml).
