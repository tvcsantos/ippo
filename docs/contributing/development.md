# Development guide

Start with the setup in the [README](https://github.com/tvcsantos/ippo#development). This page covers everything after your first build.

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

## Try the production build

```bash
npm run build
npm run preview
```

The result is a folder of static files, `dist`. Offline use only works in this build, not with `npm run dev`.

## Host your own copy

Any static host works, as long as it uses HTTPS. Browsers need that for offline use and installing. Addresses inside the app start with `#`, so the host needs no special rules.

To host Ippo under a sub-path, set `BASE_PATH`, with a slash at both ends:

```bash
BASE_PATH=/ippo/ npm run build
```

To include the developer guide, under `docs/`, run `build:site` instead:

```bash
BASE_PATH=/ippo/ npm run build:site
```

To publish your copy on GitHub Pages, choose **GitHub Actions** as the source under **Settings → Pages** in your repository, and change `BASE_PATH` in `.github/workflows/checks.yml` to its name.

> [!IMPORTANT]
> A browser ties saved progress to the site's address. If the address changes, learners need to export a backup from the old one first.

## How Ippo is published

Every push to `main` is published on GitHub Pages once all checks pass. The app is at `/ippo/` and the developer guide at `/ippo/docs/`. The `deploy` job in `.github/workflows/checks.yml` does this.
