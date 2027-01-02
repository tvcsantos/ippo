# Learning rules

Ippo brings each concept back after a while. The better the learner knows it, the longer the wait. This page says exactly how that works, and what it means for lessons, reviews and XP.

The numbers on this page live in two small files: `src/domain/learning/rules.ts` and `src/domain/gamification/rules.ts`. If you change one, update this page too.

## Modes

Every mode uses the same course. `src/domain/learning/resolve.ts` adapts it:

| Mode          | In the app            | Steps                                       | Wording of explanations    |
| ------------- | --------------------- | ------------------------------------------- | -------------------------- |
| `scratch`     | From scratch          | All steps for this mode                     | The main text              |
| `experienced` | Experienced developer | All steps for this mode                     | The `experienced` variant  |
| `transition`  | Language transition   | All steps for this mode                     | As above, plus comparisons |
| `refresher`   | Refresher             | Exercises only, with "Remind me" on request | The `experienced` variant  |

These are the names in programming courses. In courses on other subjects, `experienced` is called "Some experience", and `transition` isn't offered. See `src/screens/modes.ts`.

If a variant is missing, the main text appears. If a comparison is missing, nothing appears in its place.

## Mastery

Each concept has a level from 0 to 5. Only the **first attempt** at an exercise in a session changes it:

| First attempt                   | Effect                                                   |
| ------------------------------- | -------------------------------------------------------- |
| Right, without help             | Up one level, to at most one above where the day started |
| Right, after a hint or reminder | No change, but the concept counts as started             |
| Wrong                           | Down one level, but never below 0                        |

The daily limit means that high levels need practice on several days. Someone who starts the day at level 2 can reach 3 that day, however many exercises they do.

## Reviews

A concept is due again some days after it was last tested:

| Level | 0        | 1     | 2      | 3      | 4       | 5       |
| ----- | -------- | ----- | ------ | ------ | ------- | ------- |
| Wait  | Same day | 1 day | 3 days | 7 days | 14 days | 30 days |

An answer given with help doesn't restart the wait.

### An example

Someone finishes the lesson "Moves" on Monday 2 March, and then does every review when it's due:

| Date          | First attempt        | Level | Due again     |
| ------------- | -------------------- | ----- | ------------- |
| Mon, 2 March  | Right, several times | 1     | Tue, 3 March  |
| Tue, 3 March  | Right                | 2     | Fri, 6 March  |
| Fri, 6 March  | Right, after a hint  | 2     | The same day  |
| Sat, 7 March  | Right                | 3     | Sat, 14 March |
| Sat, 14 March | Wrong                | 2     | Tue, 17 March |

On Monday, several right answers count as one level because of the daily limit. On Friday, the answer came after a hint, so the concept stays due and is still waiting on Saturday.

### What's in a review

A review has up to 10 exercises, and up to 3 for each concept. The longest overdue concept comes first, then the weakest. Concepts take turns, so each one gets an exercise before any gets a second. For each concept, Ippo prefers:

1. Exercises near the right difficulty: 1 for levels 0 and 1, 2 for levels 2 and 3, and 3 for levels 4 and 5.
2. Among those, the ones not seen for longest.

Only exercises from completed lessons, or about concepts the learner has already met, can appear. Exercises for the learner's mode are used if the concept has any. Otherwise, those for other modes can appear.

## Practice

The practice screen offers five kinds of session. Each has up to 10 exercises, and counts as a review for XP, the daily goal and the streak.

| In the app    | Exercises                                                           |
| ------------- | ------------------------------------------------------------------- |
| Due reviews   | The review described above                                          |
| Mistakes      | The learner's [mistakes](#mistakes), oldest first                   |
| Weak concepts | Concepts at level 2 or below, weakest first                         |
| Mixed         | A random choice for the current mode, from anything already learned |
| One topic     | Up to 3 exercises about one concept                                 |

See `src/domain/learning/practice.ts`.

## Mistakes

A wrong answer adds the exercise to the learner's mistakes. It leaves the list after a correct first attempt without help, in any later session. Getting it right on a retry isn't enough.

## What comes next

Ippo recommends the first of these that applies:

1. An unfinished lesson.
2. A review, if anything is due.
3. The first lesson whose prerequisites are met.
4. If there's none, the first lesson that isn't finished, naming what it builds on.
5. Nothing. The learner is up to date, and sees the date of the next review if there is one.

A prerequisite is met at level 1, which takes one correct answer without help. If the learner's mode never tested the concept, completing the lessons that teach it is enough. A checkpoint also waits for the concepts it repeats from earlier lessons. These are recommendations: a learner can open any lesson after a notice.

## Placement quiz

The quiz is optional and suggests a starting level for each concept it covers:

| Answers about the concept | Level |
| ------------------------- | ----- |
| All right                 | 3     |
| At least half right       | 1     |
| Fewer                     | 0     |

Knowing a concept at level 3 also gives level 3 to its prerequisites, unless the quiz tested those directly. Nothing changes until the learner accepts, and a level is never lowered. Lessons whose concepts were all placed at level 3 aren't recommended.

The quiz leaves out a question when the last three answers it builds on were all wrong. An answer counts if its question tests one of the same concepts or one of their prerequisites. So a beginner gets a short quiz, and wrong answers on one topic don't hide questions about another. Concepts that weren't tested get no level, unless a right answer implies them.

Quiz answers earn no XP and don't count as mistakes.

## XP and levels

| Action                                          | XP  |
| ----------------------------------------------- | --- |
| Right first time, without help                  | 10  |
| Right after a retry or with help                | 5   |
| Completing a lesson, or a review that earned XP | 20  |

- Each exercise counts once a day. Getting it right unaided later that day adds the missing 5.
- Repeating a lesson that was already completed that day earns nothing.
- Level 2 needs 100 XP, level 3 another 200, level 4 another 300, and so on.

## Daily goal and streak

- The goal is 1, 2 or 3 completed sessions a day. Lessons and reviews count, and the placement quiz doesn't.
- Any completed lesson or review keeps the streak alive for that date, even if the goal isn't reached.
- Today never breaks a streak, because it isn't over yet.
- Flying east can skip a calendar date. Ippo then compares dates in the time zone the learner came from, so travelling doesn't break a streak.
