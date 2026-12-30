import { useProgress } from '../app/progressContext.ts';
import { currentMoment, formatDate } from '../app/today.ts';
import type { Course } from '../domain/content/schema.ts';
import { streaks } from '../domain/gamification/daily.ts';
import { levelFor } from '../domain/gamification/xp.ts';
import { masteryKey } from '../domain/learning/mastery.ts';
import { learningRules } from '../domain/learning/rules.ts';
import {
  languageStatistics,
  recentActivity,
} from '../domain/progress/statistics.ts';
import { Page } from '../ui/Page.tsx';
import { Section } from '../ui/Section.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { Stones } from '../ui/Stones.tsx';
import styles from './ProfileScreen.module.css';

const activityDays = 28;

export function ProfileScreen({ course }: { course: Course }) {
  const { progress, preferences } = useProgress();
  const now = currentMoment();
  const statistics = languageStatistics(progress, course.id);
  const streak = streaks(progress, now);
  const level = levelFor(progress.xp.total);
  const activity = recentActivity(progress, now.date, activityDays);
  const activeDays = activity.filter(({ sessions }) => sessions > 0).length;

  const figures: [string, string | number][] = [
    ['Lessons completed', statistics.lessons],
    ['Reviews completed', statistics.reviews],
    ['Exercises answered', statistics.answers],
    [
      'Right first time',
      statistics.rightFirstTime === undefined
        ? '–'
        : `${Math.round(statistics.rightFirstTime * 100)}%`,
    ],
  ];

  return (
    <Page>
      <StepHeading>Your progress</StepHeading>

      {preferences.gamification && (
        <Section title={`Level ${level.level}`}>
          <progress
            className={styles.bar}
            value={level.earned}
            max={level.needed}
            aria-label={`Progress to level ${level.level + 1}`}
          />
          <p className={styles.soft}>
            {level.needed - level.earned} XP to level {level.level + 1} ·{' '}
            {progress.xp.total} XP in total
          </p>
          <Figures
            figures={[
              ['Current streak', days(streak.current)],
              ['Longest streak', days(streak.longest)],
            ]}
          />
        </Section>
      )}

      <Section
        title="Last four weeks"
        note={`Active on ${days(activeDays)} out of ${activityDays}.`}
      >
        <ol className={styles.activity}>
          {activity.map(({ date, sessions }) => {
            const label = `${formatDate(date)}: ${sessions === 1 ? '1 session' : `${sessions} sessions`}`;
            return (
              <li
                key={date}
                data-sessions={Math.min(sessions, 3)}
                title={label}
                aria-label={label}
              />
            );
          })}
        </ol>
      </Section>

      <Section title={course.name}>
        <Figures figures={figures} />
      </Section>

      <Section
        title="Concepts"
        note="Each stone is a level. Levels rise when you answer correctly on different days."
      >
        <ul className={styles.concepts}>
          {course.concepts.map(({ id, name }) => {
            const mastery = progress.mastery.get(masteryKey(course.id, id));
            return (
              <li key={id}>
                <span>{name}</span>
                {mastery ? (
                  <Stones
                    done={mastery.level}
                    total={learningRules.maxMastery}
                    label={`${name} level`}
                  />
                ) : (
                  <span className={styles.soft}>Not started</span>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
    </Page>
  );
}

function days(count: number): string {
  return count === 1 ? '1 day' : `${count} days`;
}

function Figures({ figures }: { figures: [string, string | number][] }) {
  return (
    <dl className={styles.figures}>
      {figures.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
