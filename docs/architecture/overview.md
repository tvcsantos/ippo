# Architecture

Ippo is one web app made of static files. There is no server: lessons are part of the app, and progress stays in the browser.

## The main idea

```text
lesson files ──▶ checked and highlighted while building ──▶ course ─┐
                                                                    ├──▶ screens
learner's actions ──▶ events, saved on the device ──▶ progress ─────┘
```

- A **course** is fixed when the app is built. Mistakes in a lesson stop the build, so they never reach a learner.
- **Progress** is calculated from a list of events. Only the events are saved, never a level or a score. [Progress and storage](./progress) explains why.

## Folders

| Folder         | Contains                                                                 |
| -------------- | ------------------------------------------------------------------------ |
| `content/`     | Lessons, one folder per course                                           |
| `src/domain/`  | All the rules: content schema, checking answers, mastery, reviews and XP |
| `src/storage/` | Saving events and settings in IndexedDB                                  |
| `src/app/`     | Addresses, sessions, offline use and links between the other parts       |
| `src/screens/` | One file per screen, and the steps of a session                          |
| `src/ui/`      | Shared components, exercise controls and styles                          |
| `tools/`       | Loading, checking and highlighting content                               |
| `tests/`       | Browser tests, test courses and shared helpers                           |
| `docs/`        | This guide                                                               |

## One rule about dependencies

`src/domain` is plain TypeScript. It doesn't import React, storage or screens, use browser features, or read the clock. Functions receive the date as an argument.

That makes every rule testable without a browser, including what happens after 30 days or in another time zone. The linter enforces it.

## From lesson file to screen

1. `tools/content/load.ts` reads the YAML files and checks each one against `src/domain/content/schema.ts`.
2. `tools/content/validate.ts` checks everything that involves several files, such as references and the order of lessons.
3. `tools/content/highlight.ts` colours the code. The phone doesn't have to do this, and downloads no highlighter.
4. `tools/content/images.ts` checks the drawings. They become part of the page, so it allows only shapes, text and the app's own colours.
5. `tools/content/vitePlugin.ts` makes the result available to the app as the module `virtual:content`.
6. When a lesson opens, `resolveLesson` picks the steps and wording for the learner's [mode](./learning-rules#modes).

## A session

A lesson, review or placement quiz is a **session**, shown by `SessionScreen`. It remembers the mode it was started in, so changing the mode doesn't affect a lesson in progress.

The session itself isn't saved separately. After a restart, Ippo works out the next step from the recorded events.

## Addresses

Addresses start with `#`, such as `#/path`. A static host always serves the same file, so it needs no rules for the app's screens. See `src/app/useHashRoute.ts`.

## Offline use

In the production build, a service worker downloads the whole app on the first visit. `src/app/offline.ts` decides when to switch to a new version: when the learner moves between screens outside a session. An update never interrupts a lesson.

This guide is published next to the app, under `docs/`. The service worker leaves those addresses alone, as set in `vite.config.ts`.
