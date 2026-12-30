# Ippo: Tasks

Work for the first public release, following [PLAN.md](PLAN.md). Complete milestones in order. Write tests alongside each task; a task is not done until its tests pass.

Tasks marked **(you)** need the project owner.

## M0: Setup

- [x] **0.1** Create the local git repository, `.gitignore` and a short README
- [x] **0.2** Scaffold React, strict TypeScript and Vite, with a configurable base path
- [x] **0.3** Add linting and formatting, including the rule that keeps `src/domain` free of UI and storage imports
- [x] **0.4** Set up Vitest, Testing Library and Playwright with one passing test each
- [x] **0.5** Add a GitHub Actions workflow for lint, types, tests and build

**Done when:** one command runs every check locally, and the app starts in a browser.

## M1: First slice

### Foundations

- [x] **1.1** Define schemas for languages, concepts, units, lessons, steps, mode variants and comparisons
- [x] **1.2** Build the content loader: YAML in, validated and highlighted data out
- [x] **1.3** Define progress events and the function that derives state from them
- [x] **1.4** Store events and preferences in IndexedDB

### Lesson

- [x] **1.5** Create the exercise registry and evaluator contract
- [x] **1.6** Implement multiple choice, fill in the code and predict the output
- [x] **1.7** Create initial design tokens, light and dark themes, and basic components
- [x] **1.8** Build the lesson player: steps, hints, feedback, retry and progress
- [x] **1.9** Write the "Moves" lesson with variants for all four modes and a Kotlin comparison
- [x] **1.10** Build the Rust snippet checker and run it on the lesson

### Journey

- [x] **1.11** Build short onboarding: mode, familiar language and daily goal
- [x] **1.12** Build the lesson summary and a basic home screen with a continue action
- [x] **1.13** Build a mistake review session
- [x] **1.14** Test the journey end to end, including a reload partway through a lesson
- [x] **1.15** **(you)** Try the lesson at phone and desktop sizes and give feedback
- [x] **1.16** Adjust the lesson format based on that feedback

**Done when:** a new learner can onboard, finish the lesson, reload without losing progress, and review a mistake.

## M2: Learning engine

### Exercises

- [x] **2.1** Implement multiple answer and true or false
- [x] **2.2** Implement reorder code, with drag, tap and keyboard controls
- [x] **2.3** Implement match pairs, with tap and keyboard controls

### Learning

- [x] **2.4** Implement concept mastery levels
- [x] **2.5** Implement review scheduling
- [ ] **2.6** Implement step selection for all four modes, with fallback when a comparison is missing
- [ ] **2.7** Implement prerequisites, lesson states and the next-step recommendation with its reason
- [ ] **2.8** Choose exercise difficulty from concept mastery
- [ ] **2.9** Implement placement scoring and starting levels
- [ ] **2.10** Prove that changing mode keeps mastery and progress

### Gamification

- [ ] **2.11** Implement XP and levels, including the same-day repeat rule
- [ ] **2.12** Implement daily goals and streaks, covering midnight, time zone and clock changes

### Content tooling

- [ ] **2.13** Complete the validator: references, duplicate IDs, exercise types, answers and prerequisite cycles
- [ ] **2.14** Run the validator and Rust snippet checker in GitHub Actions with a pinned Rust version

**Done when:** all learning rules are tested without a browser, and each kind of invalid content is rejected with a clear message.

## M3: Full app

### Design

- [ ] **3.1** Finalise typography, colour, spacing, icons and motion, with checked contrast
- [ ] **3.2** Sketch mascot options
- [ ] **3.3** **(you)** Choose a mascot
- [ ] **3.4** Create the app icon, mascot artwork and lesson celebration, with reduced-motion versions

### Screens

- [ ] **3.5** Complete onboarding, including language choice, skipping and placement
- [ ] **3.6** Complete home: path, goal, streak, XP, due reviews and enrolled languages
- [ ] **3.7** Build the language catalogue, listing only courses with content
- [ ] **3.8** Build the stepping-stone learning path with every lesson state
- [ ] **3.9** Build practice: weak concepts, mistakes, due reviews, topics and random
- [ ] **3.10** Build profile: statistics, activity, mastery, XP and streaks
- [ ] **3.11** Build settings: modes, familiar languages, goals, appearance, accessibility and hiding gamification
- [ ] **3.12** Show a label on unreviewed lessons and a link for reporting problems

### Data and offline

- [ ] **3.13** Implement versioned progress export
- [ ] **3.14** Implement import with validation, a preview and safe merging
- [ ] **3.15** Request persistent storage and suggest backups occasionally
- [ ] **3.16** Make the app installable and available offline, with short install instructions
- [ ] **3.17** Apply updates only between lessons
- [ ] **3.18** Handle storage failures with a clear message

**Done when:** every screen uses real data, the app works offline after one visit, and two separate histories merge without loss or duplicates.

## M4: Content

Each lesson includes explanations, examples, exercises, hints, feedback, mode variants and useful Kotlin comparisons. Each must pass the validator and snippet checker.

- [ ] **4.1** Write a style guide and lesson template based on the M1 lesson
- [ ] **4.2** Define the concept map and prerequisites for both units

### Unit 1: Foundations

- [ ] **4.3** Variables
- [ ] **4.4** Mutability
- [ ] **4.5** Constants
- [ ] **4.6** Primitive types
- [ ] **4.7** Functions
- [ ] **4.8** Expressions and statements
- [ ] **4.9** Control flow
- [ ] **4.10** Unit 1 checkpoint

### Unit 2: Ownership

- [ ] **4.11** Stack and heap
- [ ] **4.12** Ownership
- [ ] **4.13** Moves: update the M1 lesson to match the style guide
- [ ] **4.14** Copy semantics
- [ ] **4.15** Borrowing
- [ ] **4.16** Immutable references
- [ ] **4.17** Mutable references
- [ ] **4.18** Slices
- [ ] **4.19** Unit 2 checkpoint

### Whole course

- [ ] **4.20** Assemble the placement quiz
- [ ] **4.21** Play through both units in every mode and fix gaps, repetition and pacing

**Done when:** both units can be completed in all four modes, and make sense without knowing Kotlin.

## M5: Release

### Quality

- [ ] **5.1** Automate the eight user journeys from PRD section 19 in Chromium and WebKit, at phone and desktop sizes
- [ ] **5.2** Check accessibility with axe, keyboard only and a screen reader
- [ ] **5.3** Check loading speed and download size on a simulated slow phone
- [ ] **5.4** **(you)** Install and use the app on a real phone, including offline

### Documentation

- [ ] **5.5** Complete the README: vision, stack, setup, build, deployment, testing and limitations
- [ ] **5.6** Document architecture, domain models, learning rules, exercise evaluation and persistence
- [ ] **5.7** Document the content schema and how to add a language, lesson, exercise and comparison
- [ ] **5.8** Document how to add an exercise type
- [ ] **5.9** Write the contributing guide, including how to review a lesson without coding
- [ ] **5.10** Add issue templates for lesson mistakes, bugs and new content

### Publishing

- [ ] **5.11** **(you)** Choose the code and content licences
- [ ] **5.12** **(you)** Approve creating the public GitHub repository
- [ ] **5.13** Set up automatic deployment to GitHub Pages
- [ ] **5.14** Test the public site: first visit, install, offline use and update
- [ ] **5.15** Publish the first release and open issues asking for lesson reviews

**Done when:** every item in the plan's definition of done is met.

## Later

- [ ] Rust units 3 to 8
- [ ] Achievements, daily challenges and personal bests
- [ ] More exercise types
- [ ] A second programming language
- [ ] Comparisons from languages other than Kotlin
