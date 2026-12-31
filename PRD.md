# Ippo — One Step at a Time

## 1. Product vision

Build an application called **Ippo**, a gamified microlearning platform for learning and mastering any subject. Programming languages are the first subject, not the limit.

Ippo (一歩) is a Japanese word meaning "one step". Its philosophy is that mastering something comes from taking small, consistent steps every day.

**Tagline:** Small steps. Big skills.

The application should capture the engagement, accessibility and learning experience of Duolingo while establishing its own original identity.

Any subject that can be taught in short lessons and practised with exercises belongs in Ippo, such as programming, history, music theory or a natural language. Courses share one learning engine: mastery, reviews, modes and gamification work the same way in all of them. Where a subject needs something of its own, such as compiled code examples, it adds to the engine without shaping it for everyone else.

Ippo should not simply present facts. It should help people become fluent in a subject, regardless of what they already know.

## 2. Target audience

The application should accommodate:

- Beginners who are new to a subject.
- People with some experience who want to go further without repeating the basics.
- People moving from something related that they already know, such as one programming language to another.
- People refreshing or improving existing knowledge.
- Anyone looking to build a consistent daily learning habit.

Do not assume that starting a new course means starting from scratch.

## 3. Product principles

- Learning first, gamification second.
- Small, consistent learning sessions are more valuable than occasional lengthy sessions.
- Active participation is preferable to passive reading.
- Teach users how to think in a subject, not just memorise its facts or syntax.
- Reward consistency rather than speed.
- Make mistakes meaningful learning opportunities.
- Respect the learner's existing knowledge.
- Give users control over their learning experience.
- Keep the learning engine independent of any subject.
- Avoid unnecessary dependencies, subscriptions and external services.

## 4. Onboarding

Create a welcoming and concise onboarding experience.

Allow users to:

1. Select the course they want to take.
2. Select their preferred learning mode.
3. Identify their existing knowledge, and familiar programming languages where relevant.
4. Optionally complete a placement assessment.
5. Establish a daily learning goal.
6. Begin their first personalised lesson.

Users should be able to skip optional onboarding steps and change their preferences later.

Support taking multiple courses simultaneously, with independent learning preferences and progress for each one.

## 5. Personalised learning modes

Ippo must allow users to choose how they want to take each course.

From Scratch, an experienced mode and Refresher apply to every subject. Language Transition applies only to programming languages for now. The app describes each mode in words that suit the subject. The lists below that mention code show how a mode applies to programming courses.

### 5.1. From Scratch

For users who are new to the subject. Assume little or no previous knowledge, and cover the fundamentals.

In a programming course, cover programming fundamentals alongside language-specific concepts:

- Variables and data types.
- Control flow.
- Functions.
- Data structures.
- Problem-solving.
- Basic debugging.
- Language-specific syntax.

### 5.2. Experienced

For users who already know the basics. Use concise explanations and skip the fundamentals. In programming courses, this mode is called Experienced Developer, and is for users who can program but are new to the language.

In a programming course, focus on:

- Language-specific syntax and semantics.
- Type systems.
- Memory management.
- Error handling.
- Concurrency models.
- Programming paradigms.
- Idiomatic patterns.
- Standard library features.
- Common pitfalls.
- Language-specific tooling.

Avoid unnecessarily repeating general programming fundamentals.

### 5.3. Language Transition

For users who want to learn a programming language through comparisons with a language they already know.

Allow the user to select a familiar source language and a target language.

Examples:

- Kotlin → Rust
- Java → Go
- Python → TypeScript
- JavaScript → Swift
- C++ → Rust

Use comparative examples, equivalent implementations, conceptual differences and common misconceptions to facilitate learning.

For example, when learning Rust as a Kotlin developer, introduce concepts through comparisons such as:

- Garbage collection versus ownership.
- Nullable types versus Option.
- Exceptions versus Result.
- Interfaces versus traits.
- Coroutines versus asynchronous Rust.
- Shared mutable state versus Rust's borrowing rules.

Comparative learning must be optional and explicitly selected by the user.

Where comparative content is unavailable for a particular language pair, fall back to standard language-specific explanations.

### 5.4. Refresher

For users who already know the subject and want to reinforce or improve their existing knowledge.

Focus on:

- Diagnostic exercises.
- Advanced concepts.
- Previously encountered mistakes.
- Weak knowledge areas.
- Practical challenges.
- Spaced repetition.
- Best practices.

### 5.5. Learning mode requirements

- Learning modes must be configurable independently for each course.
- Users must be able to change their learning mode at any time.
- Changing learning modes must not discard relevant learning progress.
- Offer an optional placement assessment to recommend a suitable starting point.
- Users should be able to accept or override recommendations.
- Track mastery at the concept level rather than exclusively at the lesson level.
- Reuse shared course content across learning modes.
- Adapt explanations, examples, exercises and progression instead of duplicating entire courses.

## 6. Learning content structure

Organise learning content into a structured hierarchy:

- **Course:** One subject, such as Rust, music theory or European history.
- **Unit:** A major topic or subject area.
- **Lesson:** A small, focused learning session.
- **Exercise:** An interactive question or challenge.

Additionally, define reusable concepts that can be associated with multiple lessons and exercises.

Examples of concepts in a programming course include:

- Ownership.
- Immutability.
- Error handling.
- Pattern matching.
- Generics.
- Closures.
- Concurrency.
- Type inference.

Concepts may have prerequisites and relationships with other concepts.

Each lesson should take approximately 3–10 minutes to complete and introduce a manageable number of concepts.

Learning activities should combine concise explanations, practical examples and interactive exercises.

## 7. Interactive exercise engine

Build an extensible exercise engine capable of supporting multiple exercise formats.

### Exercise types

For every subject, support:

- Multiple-choice questions.
- Multiple-answer questions.
- True or false questions.
- Match concepts with their definitions.
- Fill in the missing words.
- Put items in order.

For programming courses, also support:

- Fill in the missing code.
- Predict the output of a code snippet.
- Identify compilation errors.
- Identify and fix bugs.
- Rearrange code blocks.
- Match code snippets with their behaviour.
- Translate code between programming languages.
- Complete partially implemented functions.
- Write small code snippets.
- Understand language-specific behaviour.

Design exercise types as reusable components with consistent interaction and evaluation contracts.

Each exercise should support, where applicable:

- Instructions.
- Code snippets.
- Available answers.
- Expected answers or validation rules.
- Difficulty level.
- Associated concepts.
- Hints.
- Feedback.
- Detailed explanations.
- Relevant learning modes.
- Comparative language context.

In programming courses, provide syntax highlighting appropriate to the language.

### Feedback

Provide immediate and meaningful feedback after answering an exercise.

Feedback should:

- Clearly indicate whether the answer is correct.
- Explain why the correct answer is correct.
- Explain relevant mistakes or misconceptions.
- Provide supporting examples when useful.
- Encourage the learner to understand rather than memorise.

Do not reveal the correct answer prematurely.

Allow users to retry exercises and learn from mistakes.

## 8. Adaptive learning

Design Ippo to progressively adapt to each learner's performance.

The platform should:

- Track strengths and weaknesses by concept.
- Identify incorrectly answered exercises.
- Reintroduce concepts that require reinforcement.
- Use spaced repetition to improve long-term retention.
- Allow users to skip concepts they have already mastered.
- Adjust exercise difficulty based on performance.
- Recommend the next most useful lesson.
- Identify knowledge gaps through optional assessments.
- Provide review sessions based on learning history.

The adaptive learning system should be deterministic and explainable initially.

Do not require an AI or LLM integration for the core learning experience.

AI-generated exercises or personalised explanations may be introduced later as optional capabilities.

## 9. Gamification

Introduce motivating game mechanics that encourage consistent learning without unnecessarily restricting users.

### Features

- Experience points (XP).
- Daily learning streaks.
- Daily learning goals.
- Levels and ranks.
- Achievements and badges.
- Unlockable learning milestones.
- Visual progress indicators.
- Daily challenges.
- Personal bests.
- Lesson completion celebrations.
- Optional leaderboards.

### Gamification principles

- Avoid punitive mechanics that prevent users from continuing to learn after making mistakes.
- Do not require users to purchase additional lives or energy.
- Reward meaningful learning rather than repetitive grinding.
- Make achievements relevant to actual learning progress.
- Avoid excessive notifications and distracting animations.
- Allow users to reduce or disable optional gamification features.

Mistakes should become opportunities for learning rather than reasons to stop a session.

## 10. Application screens

### 10.1. Home

Display:

- Current learning path.
- Current streak.
- Daily goal progress.
- XP and level.
- Continue learning action.
- Daily challenge.
- Recommended review session.
- Progress across enrolled courses.

The primary action should always make it easy to resume learning.

### 10.2. Course catalogue

Allow users to:

- Discover available courses.
- Explore course descriptions.
- View covered topics.
- Select a course.
- Configure a learning mode.
- Enrol in multiple courses.
- Switch between enrolled courses.

Only advertise courses that contain actual learning content.

### 10.3. Learning path

Present an interactive visual journey containing:

- Units.
- Lessons.
- Challenges.
- Knowledge checkpoints.
- Review activities.
- Milestones.
- Completion progress.

Clearly differentiate:

- Completed lessons.
- Available lessons.
- Recommended lessons.
- Lessons with prerequisites.
- Concepts requiring review.

The learning path should adapt to the selected learning mode and the user's existing knowledge.

### 10.4. Lesson

Provide a distraction-free interactive learning experience featuring:

- Concise explanations.
- Examples, with syntax highlighting for code.
- Interactive exercises.
- Answer interactions.
- Hints.
- Immediate feedback.
- Lesson progress.

Conclude each lesson with a summary containing:

- Concepts practised.
- Accuracy.
- XP earned.
- Mistakes requiring review.
- Recommended next action.

### 10.5. Practice

Allow users to practise:

- Weak concepts.
- Previous mistakes.
- Specific topics.
- Random exercises.
- Daily challenges.
- Concepts selected through spaced repetition.

Users should be able to practise previously unlocked content without restrictions.

### 10.6. Assessment

Provide optional assessments to:

- Determine existing knowledge of the subject.
- Recommend a suitable learning path.
- Identify strengths and weaknesses.
- Allow users to skip already mastered material.

### 10.7. Profile

Display:

- Learning statistics.
- Achievements.
- Total XP.
- Current and longest streaks.
- Learning activity history.
- Enrolled courses.
- Concept mastery.
- Progress over time.

### 10.8. Settings

Allow users to configure:

- Daily learning goals.
- Learning preferences.
- Learning modes per course.
- Familiar programming languages, for programming courses.
- Appearance.
- Accessibility preferences.
- Notification preferences.
- Optional gamification features.
- Progress export and import, where supported.

## 11. Visual identity and experience

Create an original and distinctive visual identity for Ippo.

The design should be:

- Modern.
- Playful but not childish.
- Minimalist.
- Welcoming.
- Accessible.
- Mobile-first.
- Suitable for casual learners and professionals.

Draw inspiration from Japanese minimalism and the philosophy of incremental progress.

Use a consistent visual language based on:

- Typography.
- Colour.
- Iconography.
- Spacing.
- Illustration.
- Motion.
- Reusable components.

Consider creating an original mascot that accompanies the learner throughout their journey, celebrating achievements and encouraging progress.

The mascot should complement the learning experience rather than dominate it.

Support:

- Light and dark themes.
- Responsive layouts.
- Touch and keyboard interactions.
- Accessible contrast.
- Reduced-motion preferences.
- Readable code presentation on smaller screens.

Do not reproduce Duolingo's interface, mascot, illustrations, branding or visual assets.

Ippo must have its own recognisable identity.

## 12. Technical architecture

Build Ippo as an extensible, maintainable and testable application.

Select the technology stack based on the product requirements, existing repository and long-term maintainability.

Prefer a Progressive Web App for the initial release, providing a consistent experience across desktop and mobile devices.

### Architectural requirements

- Strongly typed domain models.
- Component-based user interface.
- Clear separation of responsibilities.
- Modular architecture.
- Reusable UI components.
- Independent learning and exercise engines.
- Data-driven course content.
- Extensible exercise evaluation.
- Persistent learning progress.
- Accessible interactions.
- Automated testing.
- Minimal unnecessary infrastructure.

Separate the following concerns:

- Presentation.
- Course content.
- Learning progression.
- Exercise evaluation.
- Concept mastery.
- Adaptive learning.
- Gamification.
- Persistence.
- Code execution, where applicable.

Avoid tightly coupling business logic to the UI framework.

Use clear interfaces between application capabilities without introducing unnecessary abstractions or premature microservices.

## 13. Content architecture

Define a structured, versioned and validated course content format using JSON, YAML or another suitable format.

Course content must not be hardcoded into UI components.

The content model should support:

- Course metadata, including the code language where there is one.
- Units.
- Lessons.
- Exercises.
- Concepts.
- Prerequisites.
- Difficulty.
- Explanations.
- Hints.
- Evaluation rules.
- Learning mode applicability.
- Comparative language examples, for programming courses.

Each course should have a single core curriculum that can support multiple learning modes.

Language Transition mode should be implemented through optional comparative content and learning strategies rather than separate duplicated courses for every possible language pair.

Adding a new course on any subject, unit, lesson or exercise should not require modifying the core application logic.

Adding a fundamentally new exercise interaction may require extending the exercise engine.

Provide validation tooling to detect:

- Invalid content.
- Missing references.
- Duplicate identifiers.
- Unsupported exercise types.
- Invalid answer definitions.
- Missing prerequisite concepts.
- Circular prerequisite relationships.

Document how contributors can create and maintain course content.

## 14. Exercise evaluation and code execution

Define a reusable exercise evaluation interface that supports different evaluation strategies.

Initial strategies may include:

- Exact answer matching.
- Normalised answer matching.
- Multiple-choice validation.
- Ordered sequence validation.
- Concept matching.
- Structured code validation.
- Test-based code evaluation.

Where actual code execution is required, use an appropriately isolated execution environment.

Never execute arbitrary learner code directly inside the application server process.

Code execution environments must enforce appropriate:

- Execution time limits.
- Memory limits.
- Output limits.
- Filesystem isolation.
- Network restrictions.
- Process isolation.

Do not introduce a complex multi-language execution infrastructure before it is required.

For the MVP, prioritise exercise types that can be accurately evaluated without arbitrary code execution.

Do not simulate successful code execution or claim that code has been compiled or executed when it has not.

## 15. Persistence and user data

Persist the information required to resume and personalise the learning experience:

- User preferences.
- Enrolled courses.
- Selected learning modes.
- Familiar languages.
- Lesson progress.
- Exercise attempts.
- Concept mastery.
- Mistake history.
- Review scheduling.
- XP.
- Streaks.
- Achievements.
- Daily goals.

Prefer a local-first approach for the MVP where practical.

The initial application should not require an account or external service simply to begin learning.

Design persistence so that optional account-based synchronisation can be introduced later without replacing the learning domain model.

Ensure data survives application reloads and restarts.

Support progress export and import to reduce the risk of losing learning history.

Consider offline access to downloaded learning content and locally supported exercise types.

## 16. Initial MVP

Focus on delivering a polished, functional learning experience before introducing unnecessary infrastructure.

The MVP must include:

- User onboarding.
- Course selection.
- All four learning modes.
- Independent learning preferences per course.
- Interactive learning paths.
- At least six functional exercise types.
- Immediate answer feedback.
- Lesson summaries.
- Persistent progress.
- Concept-level mastery tracking.
- XP and levels.
- Daily goals and streaks.
- Mistake review.
- Basic spaced repetition.
- Light and dark themes.
- Responsive desktop and mobile interfaces.
- A validated, extensible course content format.
- Progress export and import.

Provide meaningful functionality rather than static screens, placeholder interactions or mocked learning progress.

## 17. Initial course content

Use Rust as the first complete course.

Rust provides a meaningful opportunity to demonstrate how Ippo can teach language-specific concepts to both beginners and experienced developers.

The initial curriculum should include:

### Unit 1 — Foundations

- Variables.
- Mutability.
- Constants.
- Primitive types.
- Functions.
- Expressions and statements.
- Control flow.

### Unit 2 — Ownership

- Stack and heap concepts.
- Ownership.
- Moves.
- Copy semantics.
- Borrowing.
- Immutable references.
- Mutable references.
- Slices.

### Unit 3 — Data modelling

- Structs.
- Enums.
- Methods.
- Pattern matching.
- Option.

### Unit 4 — Error handling

- Recoverable errors.
- Result.
- Error propagation.
- The question mark operator.
- Panic and its appropriate use.

### Unit 5 — Abstractions

- Generics.
- Traits.
- Trait implementations.
- Closures.
- Iterators.

### Unit 6 — Lifetimes

- Reference validity.
- Lifetime inference.
- Explicit lifetime annotations.
- Common lifetime-related errors.

### Unit 7 — Concurrency

- Threads.
- Ownership across threads.
- Shared state.
- Mutex.
- Arc.
- Send and Sync.
- Asynchronous programming fundamentals.

### Unit 8 — Idiomatic Rust

- Common Rust patterns.
- Collections.
- Modules.
- Testing.
- Cargo.
- Standard library usage.
- Common pitfalls.

Provide original explanations, code examples and interactive exercises.

Include optional Kotlin-to-Rust comparative content to demonstrate Language Transition mode.

Ensure the same Rust curriculum remains usable without Kotlin knowledge.

Add other courses, on programming and other subjects, through the same content architecture when sufficient course material becomes available.

## 18. Future capabilities

Design the application to accommodate future capabilities without making them mandatory for the MVP:

- Courses on subjects other than programming.
- Additional programming languages.
- Comparisons with related knowledge in other subjects.
- Images and audio in lessons.
- Community-contributed courses.
- Course authoring tools.
- Sandboxed multi-language code execution.
- Optional AI tutoring.
- Optional AI-generated exercises.
- Cross-device synchronisation.
- Social features.
- Friend challenges.
- Leaderboards.
- Native mobile applications.
- Advanced software engineering topics.
- Framework-specific learning paths.
- Algorithms and data structures.
- Software architecture.
- Databases.
- Cloud computing.
- DevOps.
- Security.
- System design.

Do not implement every future capability upfront.

Prioritise a strong learning engine and a high-quality initial learning experience.

## 19. Testing and quality

Provide automated tests for critical application behaviour.

Cover:

- Course content validation.
- Exercise evaluation.
- Lesson completion.
- Learning mode selection.
- Learning mode changes.
- Concept mastery updates.
- Progression and prerequisite rules.
- XP calculation.
- Streak calculation.
- Daily goal completion.
- Mistake tracking.
- Spaced repetition scheduling.
- Persistence.
- Progress export and import.

Use end-to-end testing to verify complete user journeys, including:

1. A new user completing onboarding.
2. A beginner completing their first lesson.
3. An experienced developer following an accelerated learning path.
4. A developer selecting Kotlin-to-Rust Language Transition mode.
5. A user answering incorrectly and reviewing the mistake.
6. A user resuming learning after restarting the application.
7. A user switching learning modes without losing mastery.
8. A user exporting and restoring their progress.

Verify usability across desktop and mobile viewport sizes.

Ensure critical functionality is not dependent on visual animations or external services.

## 20. Documentation

Provide clear project documentation covering:

- Product vision.
- Technology stack.
- Local development setup.
- Build and deployment instructions.
- Application architecture.
- Domain models.
- Learning engine.
- Exercise evaluation.
- Course content schema.
- Persistence.
- Testing.
- How to add a course.
- How to create a lesson.
- How to create an exercise.
- How to add comparative language content.
- How to introduce a new exercise type.
- Current limitations and future improvements.

Make the project approachable for future contributors.

## 21. Implementation approach

Follow an incremental, working-product approach.

1. Inspect the existing repository, if one exists.
2. Establish the initial technical architecture.
3. Define the learning domain and content schema.
4. Establish Ippo's visual identity and design system.
5. Implement the reusable exercise engine.
6. Implement learning modes and progression.
7. Implement concept mastery and adaptive learning.
8. Build the application screens.
9. Implement persistence.
10. Implement gamification.
11. Populate the initial Rust curriculum.
12. Add Kotlin-to-Rust comparative content.
13. Add automated tests.
14. Validate the complete learning experience.
15. Document the project.

Make reasonable architectural decisions when requirements are unspecified and document the reasoning behind significant decisions.

Prefer simple, maintainable solutions over unnecessary complexity.

Do not stop after creating a project scaffold, architecture proposal or visual prototype. Continue until the MVP is functional, tested and usable.

## 22. Definition of success

Ippo is successful when a user can:

- Open the application on a desktop or mobile device.
- Select a course on a subject that interests them.
- Choose how they want to learn.
- Follow a personalised learning path.
- Complete short, interactive lessons.
- Receive useful feedback.
- Learn from mistakes.
- Track their progress.
- Return the next day and continue learning.
- Change their learning preferences without losing meaningful progress.

The platform should also allow a contributor to introduce new learning content without rewriting the core application.

The final product should feel like a cohesive, thoughtfully designed learning application that users genuinely want to return to every day.

**Ippo (一歩)**

**Small steps. Big skills.**

**One step at a time.**
