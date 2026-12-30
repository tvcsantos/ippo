# Ippo (一歩)

**Small steps. Big skills.**

Ippo is a free, open-source web app for learning programming languages in short daily lessons, starting with Rust. It is in early development and has no lessons yet.

See the [plan](PLAN.md), [tasks](TASKS.md) and [product requirements](PRD.md).

## Development

You need Node.js 24 or later.

```bash
npm install
npx playwright install chromium
npm run dev
```

Run every check with `npm run check`. Fix formatting with `npm run format`.

To build for a sub-path such as GitHub Pages, set `BASE_PATH`:

```bash
BASE_PATH=/ippo/ npm run build
```
