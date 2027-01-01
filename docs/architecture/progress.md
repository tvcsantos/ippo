# Progress and storage

## Events

Everything a learner does is saved as an **event**. Events are only ever added, never changed or deleted.

| Event               | Recorded when                          | Main details                                               |
| ------------------- | -------------------------------------- | ---------------------------------------------------------- |
| `goal-changed`      | The daily goal is set                  | Sessions per day: 1, 2 or 3                                |
| `session-started`   | A lesson, review or quiz begins        | Course, mode, and the lesson or list of exercises          |
| `exercise-answered` | An answer is checked                   | Exercise, concepts, correct or not, attempt, and help used |
| `step-completed`    | A step is finished                     | Session and step                                           |
| `session-completed` | The last step is finished              | Session                                                    |
| `levels-placed`     | The learner accepts a placement result | A starting level for each concept                          |

Every event also has:

- `id`: random and unique, which makes combining two devices safe.
- `at`: the time in UTC.
- `date` and `offset`: the calendar date where the learner was, and the time zone. Streaks and reviews use these.
- `seq`: the order of events recorded at the same moment.

The learner's actual answer isn't saved, only whether it was right.

`src/domain/progress/events.ts` defines the exact format.

::: tip A course is called `language` in saved data
In events and settings, `language` holds a course's ID, even for a course such as `electricity`. The name is older than courses on other subjects, and changing it would break existing progress and backups. `familiarLanguage` is a real programming language, the one that comparisons use.
:::

## Calculated state

`deriveProgress` in `src/domain/progress/derive.ts` goes through the events in order and produces a `Progress` object:

| Field         | Meaning                                                                  |
| ------------- | ------------------------------------------------------------------------ |
| `dailyGoal`   | Sessions per day                                                         |
| `sessions`    | Every session with its answers, finished steps and whether it's complete |
| `completions` | When each lesson or review was completed                                 |
| `mistakes`    | Exercises to put right, oldest first                                     |
| `mastery`     | The level of each concept, and when it was last tested                   |
| `xp`          | The total, and the XP earned in each session                             |

Streaks, due reviews and the next lesson are calculated from this when a screen needs them.

This has three benefits:

- **Rules can change.** A new formula applies to the whole history, with nothing to convert.
- **Devices can be combined.** Joining two histories means joining two lists.
- **Modes can change freely.** Mastery belongs to a course and concept, not to a mode.

## Permanent IDs

Events refer to exercises as `lesson-id/step-id`, and to concepts by ID. That's why a published ID must never change. If an exercise is removed, its past answers still count, because each one also stores its concepts.

## Settings

Settings aren't events, because only the latest value matters. They include the current course, the mode for each course, the language of the app (`locale`), the theme, motion, text size, and whether to show XP and streaks. See `src/domain/progress/preferences.ts`.

## Storage

`src/storage/progressStore.ts` is the only code that saves progress. It uses one IndexedDB database, `ippo`, with two stores:

| Store         | Contains                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| `events`      | One record per event                                                                                 |
| `preferences` | `current`, the settings, and `device`, details that stay on this device such as the last backup date |

- **Changes appear at once** and are saved in the background.
- **If saving fails**, the change stays in memory, the app shows a warning, and the learner can try again.
- **An event that can't be read** is skipped with a warning in the console, and kept in case a later version can read it.

Ippo also asks the browser not to clear its data when space is low. The browser can refuse.

## Backups

An export is a JSON file with a format version, the settings and every event. Importing works in three steps, in `src/domain/progress/backup.ts`:

1. **Check the whole file.** If anything is wrong, nothing is imported.
2. **Show what would change.**
3. **Combine.** Events with an ID that the device already has are skipped. For settings, the most recent change wins, but courses that were started on only one of the devices are kept.

Importing the same file twice changes nothing.

Ippo suggests a backup after 5 sessions that aren't in one yet, and at most once every 14 days.

## Changing the format

People have saved events and backup files in the current format, so:

- Add new fields as optional, or give them a default.
- Don't rename or remove a field, or change what it means.
- If you really need a different format, raise `version` in `backup.ts` and convert older files when they're read.
