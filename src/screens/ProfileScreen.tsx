import { useProgress } from '../app/progressContext.ts';
import { useMessages } from '../app/language.ts';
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
  const messages = useMessages();
  const { profile, days } = messages;
  const now = currentMoment();
  const statistics = languageStatistics(progress, course.id);
  const streak = streaks(progress, now);
  const level = levelFor(progress.xp.total);
  const activity = recentActivity(progress, now.date, activityDays);
  const activeDays = activity.filter(({ sessions }) => sessions > 0).length;

  const figures: [string, string | number][] = [
    [profile.lessons, statistics.lessons],
    [profile.reviews, statistics.reviews],
    [profile.answers, statistics.answers],
    [
      profile.rightFirstTime,
      statistics.rightFirstTime === undefined
        ? '–'
        : `${Math.round(statistics.rightFirstTime * 100)}%`,
    ],
  ];

  return (
    <Page>
      <StepHeading>{profile.title}</StepHeading>

      {preferences.gamification && (
        <Section title={profile.level(level.level)}>
          <progress
            className={styles.bar}
            value={level.earned}
            max={level.needed}
            aria-label={profile.progressTo(level.level + 1)}
          />
          <p className={styles.soft}>
            {profile.xp(
              level.needed - level.earned,
              level.level + 1,
              progress.xp.total,
            )}
          </p>
          <Figures
            figures={[
              [profile.currentStreak, days(streak.current)],
              [profile.longestStreak, days(streak.longest)],
            ]}
          />
        </Section>
      )}

      <Section
        title={profile.activity}
        note={profile.activeDays(activeDays, activityDays)}
      >
        <ol className={styles.activity}>
          {activity.map(({ date, sessions }) => {
            const label = `${formatDate(date, messages)}: ${messages.sessions(sessions)}`;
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

      <Section title={profile.concepts} note={profile.conceptsNote}>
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
                    label={profile.conceptLevel(name)}
                  />
                ) : (
                  <span className={styles.soft}>{profile.notStarted}</span>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
    </Page>
  );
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
