# Ippo (一歩)

**Small steps. Big skills.**

Ippo is a free, open-source web app for learning anything in short daily lessons. It starts with a programming language, Rust, and is built for any subject. _Ippo_ is Japanese for "one step".

> [!NOTE]
> Ippo is in early development. The first two Rust units, with 17 lessons, are drafted and waiting for community review.

**[Open Ippo](https://tvcsantos.github.io/ippo/)** · [Developer guide](https://tvcsantos.github.io/ippo/docs/) · [Contributing](CONTRIBUTING.md)

## Vision

- **A few minutes a day.** Each lesson teaches one idea, and reviews bring it back before you forget it.
- **It starts where you are.** The same course adapts to complete beginners, people with experience, and anyone who wants a refresher. In programming courses, it can also compare with a language you know.
- **Mistakes are part of learning.** They never block you. You get an explanation and another try.
- **Free, and yours.** There are no accounts, ads or tracking, and your progress stays on your device. Ippo has no server, so it costs nothing to run.

## Technology

| Part            | Choice                                             |
| --------------- | -------------------------------------------------- |
| App             | React, TypeScript and Vite                         |
| Lessons         | YAML files, checked with Zod and the Rust compiler |
| Progress        | IndexedDB, in the browser                          |
| Offline use     | A service worker made by `vite-plugin-pwa`         |
| Tests           | Vitest, Testing Library, Playwright and axe        |
| Developer guide | VitePress                                          |

[Architecture](docs/architecture/overview.md) explains how they fit together.

## Setup

You need [Node.js](https://nodejs.org) 24 or later.

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>.

| To do this                            | Run                   |
| ------------------------------------- | --------------------- |
| Try a course with the newer exercises | `npm run dev:samples` |
| Read the developer guide              | `npm run docs:dev`    |
| Fix formatting                        | `npm run format`      |
| Redraw the app icons                  | `npm run icons`       |

The icons come from `public/icon.svg` and `tools/icons/icon-full.svg`.

## Testing

`npm run check` runs everything below. It also needs [Rust](https://rustup.rs), and the browsers that Playwright uses:

```bash
npx playwright install chromium webkit
```

| Check                               | Command                  |
| ----------------------------------- | ------------------------ |
| Formatting                          | `npm run format:check`   |
| Code problems                       | `npm run lint`           |
| Types                               | `npm run typecheck`      |
| Learning rules, storage and tools   | `npm test`               |
| Structure of the lessons            | `npm run check:content`  |
| Rust examples, in the real compiler | `npm run check:snippets` |
| Developer guide, including links    | `npm run docs:build`     |
| Whole app in Chromium and WebKit    | `npm run test:e2e`       |

The Rust version is pinned in `tools/rust-version.txt`, because error codes can change between versions. Another version works, with a warning.

The browser tests build the app first. Most use the frozen course in `tests/first-lesson`, so editing a lesson doesn't break them. One completes the whole real course in every mode.

GitHub Actions runs the same checks for every pull request.

## Build

```bash
npm run build
npm run preview
```

The result is a folder of static files, `dist`. Offline use only works in this build, not with `npm run dev`.

To host Ippo under a sub-path, set `BASE_PATH`, with a slash at both ends:

```bash
BASE_PATH=/ippo/ npm run build
```

## Deployment

Any static host works, as long as it uses HTTPS. Browsers need that for offline use and installing. Addresses inside the app start with `#`, so the host needs no special rules.

Every push to `main` is published on GitHub Pages once all checks pass. The app is at `/ippo/` and the developer guide at `/ippo/docs/`. The `deploy` job in `.github/workflows/checks.yml` does this.

To build the same site on your computer:

```bash
BASE_PATH=/ippo/ npm run build:site
```

To publish your own copy, choose **GitHub Actions** as the source under **Settings → Pages** in your repository, and change `BASE_PATH` in the workflow to its name.

> [!IMPORTANT]
> A browser ties saved progress to the site's address. If the address changes, learners need to export a backup from the old one first.

## Limitations

- **Progress lives in one browser.** Clearing its data deletes your progress, and nothing syncs. You can export a backup and import it on another device, where the two histories are combined.
- **Ippo doesn't run your code.** Exercises are checked against the answers in the lesson, so a correct but unexpected answer can be marked wrong.
- **The lessons are drafts.** The compiler confirms that the Rust examples do what they say. Nobody but the author has reviewed the teaching yet, and the app says so.
- **Comparisons cover only Kotlin**, and no compiler checks their code.
- **Rust is the only course so far.** Courses on other subjects work, but nobody has written one yet. They can't have code, and three of the seven exercise types need it.
- **The app and lessons are only in English.**
- **Not tried yet:** listening with a screen reader. The automated accessibility tests pass.

## Contributing

You can help without writing code: [review a lesson](CONTRIBUTING.md#review-a-lesson-without-coding). The [contributing guide](CONTRIBUTING.md) covers everything else.

The [plan](PLAN.md), [tasks](TASKS.md) and [product requirements](PRD.md) explain where Ippo is going.

## Licences

- The code is under the [MIT licence](LICENSE).
- The lessons in `content/` are under [CC BY-SA 4.0](content/LICENSE). You can reuse and adapt them if you give credit and share your version under the same licence.
- The Zen Maru Gothic font is under the [SIL Open Font License](public/zen-maru-gothic-license.txt).
