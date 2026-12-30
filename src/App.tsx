import { findCourse } from './app/content.ts';
import { useProgress } from './app/progressContext.ts';
import { useHashRoute } from './app/useHashRoute.ts';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { OnboardingScreen } from './screens/OnboardingScreen.tsx';
import { SessionScreen } from './screens/SessionScreen.tsx';
import { Notice } from './ui/Notice.tsx';

export function App() {
  const { saveFailed } = useProgress();
  return (
    <>
      {saveFailed && (
        <Notice>
          Your latest progress couldn’t be saved on this device. It will be lost
          if you close Ippo. Check that your browser has free storage.
        </Notice>
      )}
      <CurrentScreen />
    </>
  );
}

function CurrentScreen() {
  const route = useHashRoute();
  const { preferences, progress } = useProgress();
  const course = findCourse(preferences?.currentLanguage ?? '');
  const settings = course && preferences?.languages[course.id];
  if (!settings) return <OnboardingScreen />;

  const session =
    route.name === 'session' ? progress.sessions.get(route.id) : undefined;
  const sessionCourse = session && findCourse(session.language);
  return session && sessionCourse ? (
    <SessionScreen key={session.id} course={sessionCourse} session={session} />
  ) : (
    <HomeScreen course={course} settings={settings} />
  );
}
