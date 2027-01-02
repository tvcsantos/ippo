# Ippo: Plan

This plan covers the first public release. [PRD.md](PRD.md) describes the full product, and [TASKS.md](TASKS.md) lists the work. Where this plan narrows the PRD, the plan applies to the first release.

## 1. What we are building

Ippo is an open-source web app for learning any subject in short daily lessons. Programming languages come first, starting with Rust. Anyone can open a link and start learning without an account. It can be added to a phone or desktop and works offline.

**Hard rule for the first release: it costs nothing to run.** There is no server, paid service, app store or custom domain. Later versions may add optional extras, but [the core app must work without them](CONTRIBUTING.md#change-the-code).

### Decisions made

| Topic         | Decision                                              |
| ------------- | ----------------------------------------------------- |
| Audience      | Anyone who wants to learn; open to contributors       |
| Subjects      | Any; the first release only has Rust                  |
| Devices       | Phone and desktop equally                             |
| App type      | Installable web app (PWA); installing is optional     |
| Stack         | React, TypeScript, Vite                               |
| Hosting       | GitHub Pages from a public repository                 |
| Progress      | Stored on the device; moved by file export and import |
| Exercises     | Checked on the device; learner code is never executed |
| First release | Rust units 1 and 2, in all four learning modes        |
| Content       | Drafted by Claude, reviewed by the community          |
| Reminders     | None                                                  |

## 2. Scope of the first release

**Included**

- Onboarding: language, mode, familiar languages, optional placement, daily goal
- Four modes: From Scratch, Experienced Developer, Language Transition, Refresher
- Learning path, lessons, feedback, hints and lesson summaries
- Seven exercise types (section 6)
- Concept mastery, mistake review and spaced repetition
- XP, levels, daily goal and streak
- Home, catalogue, path, lesson, practice, placement, profile and settings screens
- Light and dark themes, reduced motion, keyboard and touch support
- Offline use, export and import
- Content validation and contributor guides

**Later**

- Rust units 3 to 8, then other courses, on programming and other subjects
- Exercise types for filling in words and ordering items, without code
- Achievements, daily challenges, personal bests
- Remaining exercise types, including writing code freely
- Code execution, accounts, sync, leaderboards, notifications, AI features

### Differences from the PRD

- The PRD's initial curriculum has 8 units. We release 2 polished units first and add the rest as content updates.
- Achievements and daily challenges appear in the PRD's screens but not in its MVP list, so they wait.
- Notification settings are omitted because there are no notifications.

## 3. Architecture

One application in one package, with boundaries between folders:

```text
content/             Course files (YAML), one folder each
src/domain/          Learning rules in plain TypeScript, no React
  content/           Schemas and types
  exercises/         Evaluators
  learning/          Modes, progression, mastery, review
  gamification/      XP, levels, goals, streaks
  progress/          Events, derived state, merging
src/storage/         IndexedDB, export and import
src/app/             Navigation, sessions and access to progress
src/ui/              Design system and exercise components
src/screens/         Application screens
tools/               Content validator, content build, Rust snippet checker
docs/                Contributor and architecture guides
```

`src/domain` must not import React, browser storage or UI code. A lint rule enforces this. The current time is passed in, which makes streaks and reviews testable.

| Need            | Choice                                   | Reason                                            |
| --------------- | ---------------------------------------- | ------------------------------------------------- |
| Content schemas | Zod                                      | One definition for validation and types           |
| Storage         | IndexedDB through `idb`                  | Thin wrapper; suits a growing history             |
| Styling         | CSS Modules and CSS variables            | Simple theming, no runtime cost                   |
| Highlighting    | Shiki, at build time                     | Nothing to download or run on the phone           |
| Routing         | Hash-based URLs                          | GitHub Pages has no fallback for app routes       |
| Offline         | `vite-plugin-pwa`                        | Generates the manifest and service worker         |
| Tests           | Vitest, Testing Library, Playwright, axe | Logic, components, journeys, accessibility        |
| Developer guide | VitePress                                | Markdown pages with search, built to static files |

App updates are applied between lessons, never during one.

## 4. Progress model

Progress is stored as an **append-only list of events**, such as "exercise answered", "session completed" and "goal changed". Each event has a unique ID, a timestamp and the learner's local date. Mastery, XP, streaks and review dates are calculated from those events.

- **Import merges safely.** It combines two histories and drops duplicate IDs, so using a phone and a desktop loses nothing.
- **Rules can improve.** Changing a formula means recalculating, not migrating.
- **Modes can change freely.** Mastery belongs to a course and concept, not to a mode.

Preferences are stored separately, and the most recent change wins on import. Export files carry a format version and are fully validated before anything is written.

Content IDs can change until version 1.0, and learners then start that part again. If an exercise is removed, its old events still count towards its concepts, because each event records the concept IDs.

Browsers may delete stored data. Ippo will request persistent storage, encourage installing, and occasionally suggest a backup.

## 5. Course content

Each course has metadata, a concept list with prerequisites, units and lessons. A lesson is an ordered list of steps, each an explanation, a code example or an exercise.

There is **one curriculum per course**. Modes select and adapt steps:

| Mode                  | How it adapts the course                                               |
| --------------------- | ---------------------------------------------------------------------- |
| From Scratch          | All steps, including programming fundamentals                          |
| Experienced Developer | Skips fundamentals; uses concise explanations                          |
| Language Transition   | Experienced path plus comparisons with the familiar language           |
| Refresher             | Starts with exercises; shows explanations after mistakes or on request |

These are the names in programming courses. In other subjects, Experienced Developer is called Some Experience, and there is no Language Transition.

Comparisons are optional additions to a step, keyed by source language. If one is missing, the standard explanation appears. Kotlin is the first source language.

### Units

1. **Foundations:** variables, mutability, constants, primitive types, functions, expressions and statements, control flow
2. **Ownership:** stack and heap, ownership, moves, copy semantics, borrowing, immutable references, mutable references, slices

That is about 15 lessons of 3 to 10 minutes, plus one checkpoint per unit.

### Quality checks

- The validator rejects bad structure, missing references, duplicate IDs, unknown exercise types, invalid answers and circular prerequisites.
- Every Rust snippet declares its expected result: it compiles, prints specific output, or fails with a specific error code. A checker confirms this with a pinned `rustc` version on each pull request. This runs course code only, never learner code.
- Automated checks cannot judge teaching quality. Each lesson has a review status, and unreviewed lessons are labelled in the app.

## 6. Exercises

The first release has seven types: multiple choice, multiple answer, true or false, fill in the code, predict the output, reorder code and match pairs.

Each type has a schema, a pure evaluator and a UI component, joined in one registry. Adding a type means adding those three parts. "Find the compile error" and "find the bug" can use the choice types.

Fill-in answers list every accepted form and ignore insignificant whitespace. Reordering has keyboard and tap controls as well as dragging.

A wrong answer gets an explanation and a retry. The correct answer is shown only after a retry or on request.

## 7. Learning rules

The starting values below are simple, explainable and kept in two small files, one for learning and one for XP.

- **Mastery:** each concept has a level from 0 to 5. A correct first attempt raises it by one, up to one level above where the day started. A mistake on a first attempt lowers it by one. Answers after a hint or retry do not raise it.
- **Review:** levels 1 to 5 are due after 1, 3, 7, 14 and 30 days. Level 0 concepts already attempted are due immediately. The wait starts from the last mistake or unaided correct answer, so an answer given with a hint does not postpone a review.
- **Review exercises:** a review aims for a difficulty that suits each concept's level, and prefers exercises not seen for longest.
- **Prerequisites:** a lesson is recommended when its prerequisites reach level 1, meaning one unaided correct answer. A higher bar would stop learners from doing two lessons on the same day. Learners can open any lesson after a notice. A unit's checkpoint also waits for the concepts it repeats.
- **Next lesson:** resume an unfinished lesson, then offer due reviews, then the next lesson on the path.
- **Placement:** a short optional quiz suggests starting levels: 3 if every answer about a concept is right, 1 if at least half are, otherwise 0. Knowing a concept also credits its untested prerequisites. Nothing changes until the learner accepts, and earned levels are never lowered. Lessons they already know are not recommended.
- **XP:** 10 for a correct first attempt, 5 after a hint or retry, and 20 for completing a session. Each exercise earns XP once a day, although putting a mistake right later that day earns the difference. Repeating a lesson completed that day earns none.
- **Daily goal:** 1, 2 or 3 completed sessions, where a session is a lesson or a review.
- **Streak:** any completed session keeps it alive for that local date. Travel across time zones does not break it.

Mistakes never block a learner. XP, levels and streaks can be hidden.

## 8. Design direction

The look is calm, with generous space, clear type and one strong accent colour, inspired by Japanese minimalism. The learning path is a trail of stepping stones, reflecting "one step". A small original mascot appears at key moments and stays out of the way during exercises.

We target WCAG 2.2 AA and design for a 360 px wide screen first. Code scrolls inside its own block and never makes the page scroll sideways.

## 9. Milestones

| Milestone               | Result                                                               |
| ----------------------- | -------------------------------------------------------------------- |
| **M0: Setup**           | The app builds, tests run and checks are automated                   |
| **M1: First slice**     | One real lesson on moves, playable from onboarding to mistake review |
| **M2: Learning engine** | All exercise types, modes, mastery, review and gamification rules    |
| **M3: Full app**        | Every screen, plus offline use, export and import                    |
| **M4: Content**         | Units 1 and 2 complete, with Kotlin comparisons                      |
| **M5: Release**         | Tested journeys, documentation and a public site                     |

**M1 is a checkpoint.** We try the lesson on a phone and a desktop and adjust the lesson format before building further.

## 10. Risks

| Risk                             | Response                                                          |
| -------------------------------- | ----------------------------------------------------------------- |
| Lost progress                    | Persistent storage request, backup suggestions, export            |
| Incorrect or weak lessons        | Compiler checks, review labels, easy issue reporting              |
| Nobody reviews content at first  | Release with honest labels; make a review possible without coding |
| Four modes multiply content work | Shared steps by default; variants only where they help            |
| Free hosting terms change        | The output is plain static files and can move elsewhere           |

## 11. Definition of done

- The eight user journeys in PRD section 19 pass automatically in Chromium and WebKit, at phone and desktop sizes.
- A learner can finish both units in every mode, offline after the first visit.
- Progress survives a restart, a mode change, and export and import between devices.
- All content passes validation and compiler checks.
- A contributor can add a lesson using only the documentation, without changing application code.
- Running costs are zero.

## 12. Decisions made along the way

1. **Licences:** MIT for the code and CC BY-SA 4.0 for the lessons in `content/`. The name and artwork are [kept apart](TRADEMARKS.md), and contributors accept an [agreement](CONTRIBUTOR_AGREEMENT.md).
2. **Mascot:** Koishi (小石, "pebble"), a small mossy stone that matches the stepping stones.
3. **Any subject:** the goal grew from programming languages to any subject after the first release. A course about programming names its `codeLanguage`; any other course leaves it out, and can't contain code or comparisons. Saved progress still calls a course a `language`, because renaming it would break existing progress and backups for no benefit to learners.
