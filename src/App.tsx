import { useEffect } from 'react';
import { findCourse } from './app/content.ts';
import { requestPersistentStorage } from './app/offline.ts';
import { useProgress, useProgressStore } from './app/progressContext.ts';
import { useAppearance } from './app/useAppearance.ts';
import { usePageTitle } from './app/usePageTitle.ts';
import { findLesson } from './domain/content/course.ts';
import { useHashRoute, type Route } from './app/useHashRoute.ts';
import type { Course } from './domain/content/schema.ts';
import type { LearnerContext } from './domain/learning/resolve.ts';
import type { Session } from './domain/progress/derive.ts';
import { EnrolScreen } from './screens/EnrolScreen.tsx';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { LanguagesScreen } from './screens/LanguagesScreen.tsx';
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
          Your latest progress couldn’t be saved, and will be lost if you close
          Ippo. Free some space on this device, then try again.{' '}
          <Button variant="quiet" onClick={() => void store.retrySaving()}>
            Try again
          </Button>
        </Notice>
      )}
      <CurrentScreen />
    </>
  );
}

const screenTitles: Record<Route['name'], string> = {
  home: 'Home',
  path: 'Path',
  practice: 'Practice',
  profile: 'Profile',
  settings: 'Settings',
  languages: 'Languages',
  enrol: 'New language',
  // Shown when the session no longer exists, which opens home.
  session: 'Home',
};

function sessionTitle(course: Course, { start: { content } }: Session) {
  switch (content.kind) {
    case 'lesson':
      return findLesson(course, content.lessonId)?.title ?? 'Lesson';
    case 'review':
      return 'Review';
    case 'placement':
      return 'Placement quiz';
  }
}

function CurrentScreen() {
  const route = useHashRoute();
  const { preferences, progress } = useProgress();
  const course = findCourse(preferences.currentLanguage);
  const settings = course && preferences.languages[course.id];
  const session =
    route.name === 'session' ? progress.sessions.get(route.id) : undefined;
  const sessionCourse = session && findCourse(session.language);
  usePageTitle(
    !settings
      ? 'Welcome'
      : sessionCourse
        ? sessionTitle(sessionCourse, session)
        : screenTitles[route.name],
  );

  if (!settings) return <OnboardingScreen />;
  if (sessionCourse) {
    return (
      <SessionScreen
        key={session.id}
        course={sessionCourse}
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
        course={course}
        settings={settings}
      />
    </div>
  );
}

interface MainScreenProps {
  route: Route;
  course: Course;
  settings: LearnerContext;
}

function MainScreen({ route, course, settings }: MainScreenProps) {
  switch (route.name) {
    case 'path':
      return <PathScreen course={course} settings={settings} />;
    case 'practice':
      return <PracticeScreen course={course} settings={settings} />;
    case 'profile':
      return <ProfileScreen course={course} />;
    case 'settings':
      return <SettingsScreen course={course} settings={settings} />;
    case 'languages':
      return <LanguagesScreen />;
    case 'enrol': {
      const chosen = findCourse(route.language);
      return chosen ? <EnrolScreen course={chosen} /> : <LanguagesScreen />;
    }
    default:
      return <HomeScreen course={course} settings={settings} />;
  }
}
