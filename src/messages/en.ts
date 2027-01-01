import type { MainScreen } from '../app/useHashRoute.ts';
import type { LearningMode } from '../domain/content/schema.ts';
import type { Remark } from '../domain/exercises/registry.ts';
import type { ParsedBackup } from '../domain/progress/backup.ts';

const sessions = (count: number) =>
  count === 1 ? '1 session' : `${count} sessions`;
const days = (count: number) => (count === 1 ? '1 day' : `${count} days`);

type ModeDescriptions = Record<
  LearningMode,
  { name: string; description: string }
>;
type BackupProblem = Extract<ParsedBackup, { ok: false }>['reason'];

const transition = {
  name: 'Language transition',
  description: 'Compare it with a language I already know.',
};

/**
 * Every text of the app in English. Lessons are in content/.
 *
 * Other languages have the same shape, which the compiler checks. Whole
 * sentences stay together, because word order differs between languages.
 */
export const en = {
  /** Such as "Friday 2 January". */
  date: (date: Date) =>
    date.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  sessions,
  days,
  exercises: (count: number) =>
    count === 1 ? '1 exercise' : `${count} exercises`,
  dailyGoalReached: 'Daily goal reached.',
  streak: (count: number) => `${count}-day streak`,
  loading: 'Loading…',
  tryAgain: 'Try again',
  continue: 'Continue',
  cancel: 'Cancel',
  notNow: 'Not now',
  downloadBackup: 'Download backup',

  errors: {
    storage:
      'Ippo can’t open its storage in this browser, so your progress couldn’t be saved. Try leaving private browsing, then reload the page.',
    loading:
      'Ippo couldn’t load its lessons. Check your connection, then reload the page.',
    saving:
      'Your latest progress couldn’t be saved, and will be lost if you close Ippo. Free some space on this device, then try again.',
    /** Shown in the language that the learner still sees. */
    language: (name: string) =>
      `Ippo couldn’t load ${name}. Check your connection, then reload the page.`,
    reload: 'Reload',
    /** Lessons are downloaded when a course starts. */
    course: (name: string) =>
      `${name} couldn’t be downloaded. It needs a connection the first time. Your progress is safe.`,
  },

  navigation: {
    label: 'Main',
    home: 'Home',
    path: 'Path',
    practice: 'Practice',
    profile: 'Profile',
    settings: 'Settings',
  } satisfies Record<MainScreen | 'label', string>,

  titles: {
    welcome: 'Welcome',
    courses: 'Courses',
    enrol: 'New course',
    lesson: 'Lesson',
    review: 'Review',
    placement: 'Placement quiz',
  },

  language: {
    label: 'Language',
    note: 'Lessons that aren’t translated yet appear in English.',
    /** Describes what isn't in the learner's language yet. */
    courseInEnglish: 'Lessons are in English for now.',
    lessonsInEnglish: (count: number) =>
      count === 1
        ? '1 lesson is in English for now.'
        : `${count} lessons are in English for now.`,
    lessonInEnglish: 'In English for now',
  },

  courses: {
    lessons: (count: number) => (count === 1 ? '1 lesson' : `${count} lessons`),
    current: 'Learning now',
    continue: (course: string) => `Continue ${course}`,
    learn: (course: string) => `Learn ${course}`,
    missing: 'Missing a subject?',
    help: 'Help write a course on GitHub.',
  },

  enrol: {
    start: 'Start learning',
    quiz: (course: string, questions: number) =>
      `Already know some ${course}? Answer up to ${questions} questions to skip what you know.`,
    takeQuiz: 'Take the quiz first',
    skip: 'Skip and start from scratch',
  },

  onboarding: {
    introduction: (course: string | undefined) =>
      `Learn ${course ?? 'anything'} one small step at a time. It’s free, needs no account, and your progress stays on this device.`,
    course: 'What do you want to learn?',
    restore: 'Used Ippo before?',
  },

  goal: {
    label: 'How much do you want to do each day?',
    note: 'A session is one lesson or one review, usually under 10 minutes.',
  },

  modes: {
    label: (course: string) => `How do you want to learn ${course}?`,
    familiar: 'Which language do you know best?',
    noComparisons: (language: string, available: string) =>
      `There are no ${language} comparisons yet, so you’ll see the standard explanations. Available now: ${available}.`,
    /** For courses about programming. */
    programming: {
      scratch: {
        name: 'From scratch',
        description: 'I’m new to programming.',
      },
      experienced: {
        name: 'Experienced developer',
        description: 'I can program, but this language is new to me.',
      },
      transition,
      refresher: {
        name: 'Refresher',
        description: 'I know this language. Start with the exercises.',
      },
    } satisfies ModeDescriptions as ModeDescriptions,
    /** For every other subject. The transition mode isn't offered there. */
    general: {
      scratch: {
        name: 'From scratch',
        description: 'I’m new to this subject.',
      },
      experienced: {
        name: 'Some experience',
        description: 'I know the basics. Keep the explanations short.',
      },
      transition,
      refresher: {
        name: 'Refresher',
        description: 'I know this subject. Start with the exercises.',
      },
    } satisfies ModeDescriptions as ModeDescriptions,
  },

  home: {
    today: 'Today',
    goal: 'Daily goal',
    goalReached: 'Daily goal reached. Anything more is a bonus.',
    progress: (done: number, goal: number) =>
      `${done} of ${goal} ${goal === 1 ? 'session' : 'sessions'} done`,
    level: (level: number, xp: number) => `Level ${level} · ${xp} XP`,
    review: 'Time to review',
    reviewReason: (exercises: number, concepts: string) =>
      `${exercises === 1 ? '1 exercise' : `${exercises} exercises`} to help you remember: ${concepts}.`,
    startReview: 'Start review',
    upToDate: 'You’re up to date',
    nextReview: (date: string) =>
      `Your next review is on ${date}. Until then, you can practise anything you like.`,
    noMoreLessons:
      'There are no more lessons yet. You can practise anything you like.',
    choosePractice: 'Choose practice',
    suggestion: 'Suggestion',
    backup:
      '**Keep your progress safe.** It’s stored only in this browser. A backup file lets you restore it or move to another device.',
  },

  lesson: {
    minutes: (minutes: number) => `About ${minutes} minutes`,
    unreviewed: 'Not yet reviewed by the community',
    easierAfter: (concepts: string) =>
      `Easier after: ${concepts}. You can still start it now.`,
    continue: 'Continue lesson',
    again: 'Practise again',
    start: 'Start lesson',
  },

  path: {
    title: (course: string) => `${course} path`,
    quiz: (course: string) => `Know some ${course} already?`,
    quizNote: (questions: number) =>
      `Answer up to ${questions} questions to skip what you know.`,
    takeQuiz: 'Take the quiz',
    inProgress: 'In progress',
    reviewDue: 'Completed, review due',
    completed: 'Completed',
    known: 'You know this already',
    available: 'Ready to start',
    needsPrerequisites: 'Builds on other lessons',
  },

  practice: {
    nothingYet:
      'Practice uses what you’ve already learned. Finish your first lesson, then come back here.',
    due: {
      title: 'Due reviews',
      description: 'Concepts you’re about to forget.',
      empty: 'Nothing is due today.',
      action: 'Start due reviews',
    },
    mistakes: {
      title: 'Mistakes',
      description:
        'Get each one right first time, without a hint, to clear it.',
      empty: 'No mistakes to put right.',
      action: 'Review mistakes',
    },
    weak: {
      title: 'Weak concepts',
      description: 'What you know least, first.',
      empty: 'No weak concepts right now.',
      action: 'Strengthen weak concepts',
    },
    random: {
      title: 'Mixed',
      description: 'A surprise from everything you’ve learned.',
      empty: '',
      action: 'Start mixed practice',
    },
    oneTopic: 'One topic',
    topic: 'Topic',
    practiseTopic: 'Practise topic',
  },

  profile: {
    title: 'Your progress',
    lessons: 'Lessons completed',
    reviews: 'Reviews completed',
    answers: 'Exercises answered',
    rightFirstTime: 'Right first time',
    level: (level: number) => `Level ${level}`,
    progressTo: (level: number) => `Progress to level ${level}`,
    xp: (missing: number, level: number, total: number) =>
      `${missing} XP to level ${level} · ${total} XP in total`,
    currentStreak: 'Current streak',
    longestStreak: 'Longest streak',
    activity: 'Last four weeks',
    activeDays: (active: number, total: number) =>
      `Active on ${days(active)} out of ${total}.`,
    concepts: 'Concepts',
    conceptsNote:
      'Each stone is a level. Levels rise when you answer correctly on different days.',
    conceptLevel: (concept: string) => `${concept} level`,
    notStarted: 'Not started',
  },

  session: {
    leave: 'Leave',
    progress: 'Session progress',
    allDone: 'All steps done',
    seeSummary: 'See summary',
    report: 'Report a problem',
    lessonComplete: 'Lesson complete',
    reviewComplete: 'Review complete',
    rightFirstTime: (right: number, total: number) =>
      `${right} of ${total} right first time`,
    earned: (xp: number) => `${xp} XP earned`,
    practised: 'What you practised',
    mistakes: 'Worth another look',
    mistakesNote: 'You can review these in Practice.',
    backToHome: 'Back to home',
  },

  placement: {
    known: 'You already know some of this',
    beginning: 'The beginning is a good place to start',
    concepts: 'Ippo can start you further along with these concepts:',
    note: 'Every lesson stays open, so you can always go back.',
    skip: 'Skip what I know',
    fromBeginning: 'Start from the beginning',
    firstLesson: 'Go to the first lesson',
  },

  exercise: {
    check: 'Check answer',
    next: 'Next',
    showHint: 'Show hint',
    hint: 'Hint',
    remind: 'Remind me',
    showAnswer: 'Show answer',
    dontKnow: 'I don’t know',
    correct: 'Correct',
    answer: 'Here’s the answer',
    wrong: 'Not quite',
    wrongCode: 'Look at the code once more, or use the hint if you’re stuck.',
    remark: (remark: Remark): string => {
      switch (remark.kind) {
        case 'incomplete':
          return 'What you chose is right, but something is missing.';
        case 'items-in-place':
          return remark.right === 0
            ? 'Nothing is in the right place yet. What has to come first?'
            : `${remark.right} of ${remark.total} are in the right place. Which would you move?`;
        case 'pairs-right':
          return `${remark.right} of ${remark.total} pairs are right. Which would you change?`;
      }
    },
    comparedWith: (language: string) => `Compared with ${language}`,
    chooseOne: 'Choose one answer',
    chooseAll: 'Choose all that apply',
    trueOrFalse: 'True or false?',
    true: 'True',
    false: 'False',
    output: 'Output',
    yourOrder: 'Your order',
    codeBlocks: 'Code blocks',
    code: 'Code',
    codeIn: (language: string) => `${language} code`,
    codeStart: 'Start of the code',
    codeEnd: 'End of the code',
    moveUp: (item: string) => `Move up: ${item}`,
    moveDown: (item: string) => `Move down: ${item}`,
    moved: (position: number, total: number) =>
      `Moved to position ${position} of ${total}`,
    pairing:
      'Choose an item, then its match. Choose a paired item to change it.',
    items: 'Items',
    matches: 'Matches',
    paired: 'Paired',
    pairRemoved: 'Pair removed',
    /** Comes before the other half of a pair, for screen readers. */
    pairedWith: ', paired with',
    /** Read out for a row of stones. */
    stones: (done: number, total: number) => `${done} of ${total}`,
  },

  settings: {
    learning: 'Learning',
    appearance: 'Appearance',
    theme: 'Theme',
    sameAsDevice: 'Same as device',
    light: 'Light',
    dark: 'Dark',
    textSize: 'Text size',
    standard: 'Standard',
    large: 'Large',
    movement: 'Movement',
    reduced: 'Reduced',
    gamification: 'XP, levels and streaks',
    show: 'Show',
    hide: 'Hide',
    gamificationNote: 'Hiding them doesn’t change your progress.',
    backup: 'Backup',
    backupNote:
      'Your progress is stored only in this browser. Use a backup file to keep it safe or move it to another device.',
    lastBackup: (date: string) => `Last backup: ${date}`,
    install: 'Install',
    about: 'About',
    aboutNote:
      'Ippo is free and open source. It has no ads, accounts or tracking.',
    project: 'See the project on GitHub.',
  },

  importBackup: {
    choose: 'Add progress from a backup file',
    question: 'Add this backup?',
    nothingNew: 'This device already has all the progress in it.',
    changes: (added: number, total: number, xp: number) =>
      `It adds ${added} completed ${added === 1 ? 'session' : 'sessions'}. You’ll have ${sessions(total)} and ${xp} XP in total.`,
    nothingLost:
      'Nothing on this device is lost. The most recently changed settings are kept.',
    add: 'Add backup',
    added: 'Backup added.',
    problems: {
      'not-a-backup': 'This file isn’t an Ippo backup.',
      'newer-version':
        'This backup comes from a newer version of Ippo. Update Ippo on this device, then try again.',
      damaged: 'This backup is damaged, so nothing was imported.',
    } satisfies Record<BackupProblem, string> as Record<BackupProblem, string>,
  },

  install: {
    installed: 'Ippo is installed on this device and works offline.',
    prompt: 'Install Ippo to open it like any other app, even offline.',
    action: 'Install Ippo',
    shareMenu:
      'To open Ippo like any other app, tap **Share** in your browser, then **Add to Home Screen**.',
    browserMenu:
      'Ippo works offline in this browser. To open it like any other app, look for **Install** or **Add to Home screen** in your browser’s menu.',
  },
};

export type Messages = typeof en;
