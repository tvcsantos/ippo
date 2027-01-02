# Add a course

A course can be about any subject. This is the one kind of content that also needs small changes to the project.

Please [suggest it](https://github.com/tvcsantos/ippo/issues/new?template=new-content.yml) first, because a course is a lot of work and needs reviewers. One unit with a few lessons is enough to begin with. AI basics has only one.

1. **Create the folder**, such as `content/go`, with `course.yaml`, `concepts.yaml` and at least one unit.

   ```yaml
   formatVersion: 1
   id: go
   name: Go
   summary: A small language for fast and reliable services.
   codeLanguage: go
   units: [foundations]
   ```

   `codeLanguage` is a name that [Shiki](https://shiki.style/languages) knows. Leave it out if the course isn't about programming. `tests/general` is a small example of such a course, and the [schema](./schema.md#course) says what it can contain.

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
