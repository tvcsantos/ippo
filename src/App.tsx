import { useEffect } from 'react';
import { useCourses } from './app/courses.ts';
import { useCatalogue, useMessages } from './app/language.ts';
import { requestPersistentStorage } from './app/offline.ts';
import { useProgress, useProgressStore } from './app/progressContext.ts';
import { useAppearance } from './app/useAppearance.ts';
import { usePageTitle } from './app/usePageTitle.ts';
import { findLesson } from './domain/content/course.ts';
import type { Messages } from './messages/index.ts';
import { useHashRoute, type Route } from './app/useHashRoute.ts';
import type { Course, CourseSummary } from './domain/content/schema.ts';
import type { LearnerContext } from './domain/learning/resolve.ts';
import type { Session } from './domain/progress/derive.ts';
import { CoursePending } from './screens/CoursePending.tsx';
import { EnrolScreen } from './screens/EnrolScreen.tsx';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { CoursesScreen } from './screens/CoursesScreen.tsx';
import { OnboardingScreen } from './screens/OnboardingScreen.tsx';
import { PathScreen } from './screens/PathScreen.tsx';
import { PracticeScreen } from './screens/PracticeScreen.tsx';
import { ProfileScreen } from './screens/ProfileScreen.tsx';
import { SessionScreen } from './screens/SessionScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { Button } from './ui/Button.tsx';
import { MainNav } from './ui/MainNav.tsx';
import { Notice } from './ui/Notice.tsx';
import styles from './App.module.css';

export function App() {
  const store = useProgressStore();
  const { saveFailed, preferences, progress } = useProgress();
  const messages = useMessages();
  useAppearance(preferences);

  // Some browsers ask the learner, so wait until there is progress to keep.
  const hasProgress = progress.completions.length > 0;
  useEffect(() => {
    if (hasProgress) requestPersistentStorage().catch(console.warn);
  }, [hasProgress]);

  return (
    <>
      {saveFailed && (
        <Notice>
          {messages.errors.saving}{' '}
          <Button variant="quiet" onClick={() => void store.retrySaving()}>
            {messages.tryAgain}
          </Button>
        </Notice>
      )}
      <CurrentScreen />
    </>
  );
}

function screenTitle(name: Route['name'], messages: Messages): string {
  switch (name) {
    case 'courses':
    case 'enrol':
      return messages.titles[name];
    // Shown when the session no longer exists, which opens home.
    case 'session':
      return messages.navigation.home;
    default:
      return messages.navigation[name];
  }
}

function sessionTitle(
  course: Course,
  { start: { content } }: Session,
  { titles }: Messages,
) {
  switch (content.kind) {
    case 'lesson':
      return findLesson(course, content.lessonId)?.title ?? titles.lesson;
    case 'review':
      return titles.review;
    case 'placement':
      return titles.placement;
  }
}

function CurrentScreen() {
  const route = useHashRoute();
  const messages = useMessages();
  const { findSummary } = useCatalogue();
  const { loaded } = useCourses();
  const { preferences, progress } = useProgress();
  const course = findSummary(preferences.currentLanguage);
  const settings = course && preferences.languages[course.id];
  const session =
    route.name === 'session' ? progress.sessions.get(route.id) : undefined;
  const sessionSummary = session && findSummary(session.language);
  const sessionCourse = session && loaded[session.language];
  usePageTitle(
    !settings
      ? messages.titles.welcome
      : sessionCourse
        ? sessionTitle(sessionCourse.course, session, messages)
        : screenTitle(route.name, messages),
  );

  if (!settings) return <OnboardingScreen />;
  if (sessionSummary) {
    if (!sessionCourse) return <CoursePending course={sessionSummary} />;
    return (
      <SessionScreen
        key={session.id}
        course={sessionCourse.course}
        assets={sessionCourse.assets}
        session={session}
      />
    );
  }
  return (
    <div className={styles.shell}>
      <MainNav current={route.name === 'session' ? 'home' : route.name} />
      <MainScreen
        key={`${route.name} ${course.id}`}
        route={route}
        summary={course}
        settings={settings}
      />
    </div>
  );
}

interface MainScreenProps {
  route: Route;
  summary: CourseSummary;
  settings: LearnerContext;
}

function MainScreen({ route, summary, settings }: MainScreenProps) {
  const { findSummary } = useCatalogue();
  const course = useCourses().loaded[summary.id]?.course;
  // These work without the lessons.
  switch (route.name) {
    case 'settings':
      return <SettingsScreen course={summary} settings={settings} />;
    case 'courses':
      return <CoursesScreen />;
    case 'enrol': {
      const chosen = findSummary(route.course);
      return chosen ? <EnrolScreen course={chosen} /> : <CoursesScreen />;
    }
  }
  if (!course) return <CoursePending course={summary} />;
  switch (route.name) {
    case 'path':
      return <PathScreen course={course} settings={settings} />;
    case 'practice':
      return <PracticeScreen course={course} settings={settings} />;
    case 'profile':
      return <ProfileScreen course={course} />;
    default:
      return <HomeScreen course={course} settings={settings} />;
  }
}
