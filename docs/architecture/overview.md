# Architecture

Ippo is one web app made of static files. There is no server: lessons are files next to the app, and progress stays in the browser.

## The main idea

<div class="flow">
  <ol>
    <li>Lesson files</li>
    <li>Checked and highlighted while building</li>
    <li><strong>Course</strong></li>
  </ol>
  <ol>
    <li>Learner's actions</li>
    <li>Events, saved on the device</li>
    <li><strong>Progress</strong></li>
  </ol>
  <p>Screens</p>
</div>

- A **course** is fixed when the app is built. Mistakes in a lesson stop the build, so they never reach a learner.
- **Progress** is calculated from a list of events. Only the events are saved, never a level or a score. [Progress and storage](./progress.md) explains why.

## Folders

| Folder          | Contains                                                                 |
| --------------- | ------------------------------------------------------------------------ |
| `content/`      | Lessons, one folder per course                                           |
| `src/domain/`   | All the rules: content schema, checking answers, mastery, reviews and XP |
| `src/storage/`  | Saving events and settings in IndexedDB                                  |
| `src/app/`      | Addresses, sessions, offline use and links between the other parts       |
| `src/screens/`  | One file per screen, and the steps of a session                          |
| `src/ui/`       | Shared components, exercise controls and styles                          |
| `src/messages/` | The texts of the app, one file per language                              |
| `tools/`        | Loading, checking and highlighting content                               |
| `tests/`        | Browser tests, test courses and shared helpers                           |
| `docs/`         | This guide                                                               |

## Where to change things

| To change                                 | Look in                                                         |
| ----------------------------------------- | --------------------------------------------------------------- |
| The text of a button or message           | `src/messages/en.ts`, and the same place in the other languages |
| A colour, size or font                    | `src/ui/styles/tokens.css`                                      |
| What a screen shows                       | `src/screens/`                                                  |
| When a concept is reviewed, or its level  | `src/domain/learning/rules.ts`                                  |
| How much XP something earns               | `src/domain/gamification/rules.ts`                              |
| Which ways of writing an answer are right | `src/domain/exercises/normalise.ts`                             |
| What a lesson file can contain            | `src/domain/content/schema.ts`                                  |
| What is saved about a learner             | `src/domain/progress/events.ts`                                 |

## One rule about dependencies

`src/domain` is plain TypeScript. It doesn't import React, storage or screens, use browser features, or read the clock. Functions receive the date as an argument.

That makes every rule testable without a browser, including what happens after 30 days or in another time zone. The linter enforces it.

## From lesson file to screen

1. `tools/content/load.ts` reads the YAML files and checks each one against `src/domain/content/schema.ts`.
2. `tools/content/validate.ts` checks everything that involves several files, such as references and the order of lessons.
3. `tools/content/highlight.ts` colours the code. The phone doesn't have to do this, and downloads no highlighter. Only the colours are stored, by position, because the course already contains the code.
4. `tools/content/images.ts` checks the drawings. They become part of the page, so it allows only shapes, text and the app's own colours.
5. `tools/content/loadTranslations.ts` puts the words of each [translation](../content/translate.md) into a copy of the course. Lessons without one stay in English.
6. `tools/content/vitePlugin.ts` makes the result available to the app as the module `virtual:content`. A small catalogue describes every course. Each course then has one file per language, and one for its code and drawings, so nobody downloads a course they don't take or a language they don't read.
7. When a lesson opens, `resolveLesson` picks the steps and wording for the learner's [mode](./learning-rules.md#modes).

## A session

A lesson, review or placement quiz is a **session**, shown by `SessionScreen`. It remembers the mode it was started in, so changing the mode doesn't affect a lesson in progress.

The session itself isn't saved separately. After a restart, Ippo works out the next step from the recorded events.

## Languages

`src/app/language.ts` loads the texts of the app and the catalogue in one language, before the first screen appears. Components get them from `useMessages` and `useCatalogue`. When the learner chooses another language, `LanguageProvider` loads it and then switches, and keeps the old one if that fails.

Rules in `src/domain` return what happened, such as how many pairs are right, and never a sentence. `src/messages` puts it into words.

## Loading courses

The catalogue is enough to choose a course and change its settings. `CoursesProvider` downloads the lessons of every course that the learner has started, and components get them from `useCourses`. Until a course is there, `CoursePending` takes its place.

## Addresses

Addresses start with `#`, such as `#/path`. A static host always serves the same file, so it needs no rules for the app's screens. See `src/app/useHashRoute.ts`.

## Offline use

In the production build, a service worker downloads the app on the first visit, with the catalogue and the texts of the app in every language. `src/app/offline.ts` decides when to switch to a new version: when the learner moves between screens outside a session. An update never interrupts a lesson.

The app keeps the courses that the learner has started in a separate cache, in the language they use. After an update, it downloads them again, and removes the files of the old version.

This guide is published next to the app, under `docs/`. The service worker leaves those addresses alone, as set in `vite.config.ts`.
