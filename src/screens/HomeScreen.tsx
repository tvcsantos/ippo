import { useProgress } from '../app/progressContext.ts';
import { useMessages } from '../app/language.ts';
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
  const messages = useMessages();
  const { home } = messages;
  const now = currentMoment();
  const { done, goal, reached } = dailyGoalOn(progress, now.date);
  const streak = streaks(progress, now).current;

  return (
    <Page>
      <header className={styles.header}>
        <div>
          <StepHeading>{course.name}</StepHeading>
          <p>
            {modeDescriptionsFor(course, messages)[settings.mode].name} ·{' '}
            <a href={routeHash({ name: 'courses' })}>
              {messages.titles.courses}
            </a>
          </p>
        </div>
        <Koishi mood={reached ? 'happy' : 'calm'} size={80} />
      </header>

      <NextStepCard course={course} settings={settings} />

      <Section title={home.today}>
        <Stones done={Math.min(done, goal)} total={goal} label={home.goal} />
        <p className={styles.soft}>
          {reached ? home.goalReached : home.progress(done, goal)}
        </p>
        {preferences.gamification && (
          <p className={styles.soft}>
            {streak > 0 && `${messages.streak(streak)} · `}
            {home.level(levelFor(progress.xp.total).level, progress.xp.total)}
          </p>
        )}
      </Section>

      <Suggestions />
    </Page>
  );
}
