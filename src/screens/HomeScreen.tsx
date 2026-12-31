import { useProgress } from '../app/progressContext.ts';
import { currentMoment } from '../app/today.ts';
import { routeHash } from '../app/useHashRoute.ts';
import type { Course } from '../domain/content/schema.ts';
import { dailyGoalOn, streaks } from '../domain/gamification/daily.ts';
import { levelFor } from '../domain/gamification/xp.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { Koishi } from '../ui/Koishi.tsx';
import { Page } from '../ui/Page.tsx';
import { Section } from '../ui/Section.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { Stones } from '../ui/Stones.tsx';
import { NextStepCard } from './home/NextStepCard.tsx';
import { Suggestions } from './home/Suggestions.tsx';
import styles from './HomeScreen.module.css';
import { modeDescriptionsFor } from './modes.ts';

interface HomeScreenProps {
  course: Course;
  settings: LearnerContext;
}

export function HomeScreen({ course, settings }: HomeScreenProps) {
  const { progress, preferences } = useProgress();
  const now = currentMoment();
  const { done, goal, reached } = dailyGoalOn(progress, now.date);
  const streak = streaks(progress, now).current;

  return (
    <Page>
      <header className={styles.header}>
        <div>
          <StepHeading>{course.name}</StepHeading>
          <p>
            {modeDescriptionsFor(course)[settings.mode].name} ·{' '}
            <a href={routeHash({ name: 'courses' })}>Courses</a>
          </p>
        </div>
        <Koishi mood={reached ? 'happy' : 'calm'} size={80} />
      </header>

      <NextStepCard course={course} settings={settings} />

      <Section title="Today">
        <Stones done={Math.min(done, goal)} total={goal} label="Daily goal" />
        <p className={styles.soft}>
          {reached
            ? 'Daily goal reached. Anything more is a bonus.'
            : `${done} of ${goal} ${goal === 1 ? 'session' : 'sessions'} done`}
        </p>
        {preferences.gamification && (
          <p className={styles.soft}>
            {streak > 0 && `${streak}-day streak · `}
            Level {levelFor(progress.xp.total).level} · {progress.xp.total} XP
          </p>
        )}
      </Section>

      <Suggestions />
    </Page>
  );
}
