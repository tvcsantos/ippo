# Ippo (一歩)

**Small steps. Big skills.**

Ippo is a free, open-source web app for learning programming languages in short daily lessons, starting with Rust. It is in early development, with one trial lesson so far.

See the [plan](PLAN.md), [tasks](TASKS.md) and [product requirements](PRD.md).

## Development

You need Node.js 24 or later.

```bash
npm install
npx playwright install chromium
npm run dev
```

Run every check with `npm run check`. Fix formatting with `npm run format`.

Lessons live in `content/`. `npm run check:content` lists any mistakes in their structure. `npm run check:snippets` runs their Rust examples with the real compiler, so it needs [Rust](https://rustup.rs) installed. Comparison code in other languages is not checked automatically.

`npm run dev:samples` opens a small test course with the newer exercise types.

The app icons are drawn from `public/icon.svg` and `tools/icons/icon-full.svg`. Run `npm run icons` after changing either.

Offline support works only in a production build, so test it with `npm run build` and `npm run preview`.

To build for a sub-path such as GitHub Pages, set `BASE_PATH`:

```bash
BASE_PATH=/ippo/ npm run build
```

## Licences

- The code is under the [MIT licence](LICENSE).
- The lessons in `content/` are under [CC BY-SA 4.0](content/LICENSE). You can reuse and adapt them if you give credit and share your version under the same licence.
- The Zen Maru Gothic font is under the [SIL Open Font License](public/zen-maru-gothic-license.txt).
