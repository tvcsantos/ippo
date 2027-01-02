# Development

The commands, checks and releases behind Ippo. If the app isn't running on your computer yet, [set it up](../get-started.md#set-up-the-project) first.

## Technology

| Part            | Choice                                             |
| --------------- | -------------------------------------------------- |
| App             | React, TypeScript and Vite                         |
| Lessons         | YAML files, checked with Zod and the Rust compiler |
| Progress        | IndexedDB, in the browser                          |
| Offline use     | A service worker made by `vite-plugin-pwa`         |
| Tests           | Vitest, Testing Library, Playwright and axe        |
| Developer guide | VitePress                                          |

[Architecture](../architecture/overview.md) explains how they fit together.

## Everyday commands

| To do this                            | Run                   |
| ------------------------------------- | --------------------- |
| Start the app                         | `npm run dev`         |
| Try a course with the newer exercises | `npm run dev:samples` |
| Read the developer guide              | `npm run docs:dev`    |
| Fix formatting                        | `npm run format`      |
| Run the unit tests after every change | `npm run test:watch`  |
| Redraw the app icons                  | `npm run icons`       |

The icons come from `public/icon.svg` and `tools/icons/icon-full.svg`.

## Run every check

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

### Run only some tests

To run the unit tests in one file, add its path or part of its name:

```bash
npm test -- mastery
```

The browser tests run in four projects: `desktop` and `phone` in Chromium, and `webkit-desktop` and `webkit-phone` in WebKit. To run one file in one of them:

```bash
npm run test:e2e -- lesson.spec.ts --project phone
```

This still builds the app and the developer guide first. The tests use ports 4173 to 4175, so those must be free.

### Download size

Learners download the app on the first visit, and each course when they start it. `tests/e2e/downloadSize.spec.ts` fails if the app and any one course together take 350 kB or more after compression, not counting the developer guide. Every language of a course counts separately. The test prints the size of each course.

## Try the production build

```bash
npm run build
npm run preview
```

The result is a folder of static files, `dist`. Offline use only works in this build, not with `npm run dev`.

## Host your own copy

If you change Ippo and publish the result, give it [your own name and artwork](https://github.com/tvcsantos/ippo/blob/main/TRADEMARKS.md).

Any static host works, as long as it uses HTTPS. Browsers need that for offline use and installing. Addresses inside the app start with `#`, so the host needs no special rules.

To host Ippo under a sub-path, set `BASE_PATH`, with a slash at both ends:

```bash
BASE_PATH=/ippo/ npm run build
```

To include the developer guide, under `docs/`, run `build:site` instead:

```bash
BASE_PATH=/ippo/ npm run build:site
```

To publish your copy on GitHub Pages:

1. Choose **GitHub Actions** as the source under **Settings → Pages** in your repository.
2. In `.github/workflows/checks.yml`, change both `BASE_PATH` values to your repository's name, such as `/my-copy/`.
3. Change the repository's address in `src/app/links.ts` and `docs/.vitepress/config.ts`. Otherwise, **Report a problem** and the links to GitHub lead to the original project. Change the app's address in `docs/.vitepress/config.ts` too, for **Open Ippo**.

> [!IMPORTANT]
> A browser ties saved progress to the site's address. If the address changes, learners need to export a backup from the old one first.

## How Ippo is published

Every push to `main` is published on GitHub Pages once all checks pass. The app is at `/ippo/` and the developer guide at `/ippo/docs/`. The `deploy` job in `.github/workflows/checks.yml` does this.

## Make a release

A release gives a version number to what is on `main`. Learners don't wait for one, because every push to `main` is already published.

A maintainer starts it on GitHub, under **Actions → Release → Run workflow**. Turn on **Preview the release without writing or pushing** to see the next version first.

The workflow in `.github/workflows/release.yml` then:

1. Uses [Versu](https://github.com/versuhq/versu) to work out the next version from the [commit messages](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md#commit-messages), and update `package.json`, `package-lock.json` and `CHANGELOG.md`.
2. Runs the linter, type check, unit tests and content check, and builds the site. It doesn't run the browser tests or the Rust examples, so check that they passed on `main` first.
3. Commits the new version, adds a tag such as `v0.3.0`, and creates the GitHub release.

If a check fails, nothing is committed, tagged or published. Don't edit the version or `CHANGELOG.md` by hand.
