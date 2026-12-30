import { findExercise, startSession } from '../app/sessions.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { openSession } from '../app/useHashRoute.ts';
import type { Course } from '../domain/content/schema.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { toLocalDate } from '../domain/localDate.ts';
import { latestLessonSession } from '../domain/progress/derive.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Page } from '../ui/Page.tsx';
import { Stones } from '../ui/Stones.tsx';
import { modeDescriptions } from './modes.ts';
import styles from './HomeScreen.module.css';

const maxReviewLength = 10;

interface HomeScreenProps {
  course: Course;
  settings: LearnerContext;
}

export function HomeScreen({ course, settings }: HomeScreenProps) {
  const store = useProgressStore();
  const { progress } = useProgress();

  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const today = toLocalDate(new Date(), timeZone);
  const doneToday = progress.completedSessionsByDate.get(today) ?? 0;

  const mistakes = progress.mistakes
    .filter((mistake) => mistake.language === course.id)
    .filter((mistake) => findExercise(course, mistake.exercise))
    .map((mistake) => mistake.exercise);

  return (
    <Page>
      <header className={styles.header}>
        <h1>{course.name}</h1>
        <p>{modeDescriptions[settings.mode].name}</p>
      </header>

      <section className={styles.goal} aria-labelledby="goal">
        <h2 id="goal">Today</h2>
        <Stones
          done={Math.min(doneToday, progress.dailyGoal)}
          total={progress.dailyGoal}
          label="Daily goal"
        />
        <p>
          {doneToday >= progress.dailyGoal
            ? 'Daily goal reached. Anything more is a bonus.'
            : `${doneToday} of ${progress.dailyGoal} ${progress.dailyGoal === 1 ? 'session' : 'sessions'} done`}
        </p>
      </section>

      {course.units.map((unit) => (
        <section key={unit.id} className={styles.unit}>
          <h2>{unit.title}</h2>
          <p>{unit.summary}</p>
          {unit.lessons.map((lesson) => {
            const session = latestLessonSession(progress, course.id, lesson.id);
            const unfinished = session && !session.completed;
            return (
              <Card key={lesson.id}>
                <h3>{lesson.title}</h3>
                <p>{lesson.summary}</p>
                <p className={styles.meta}>
                  About {lesson.minutes} minutes
                  {lesson.review === 'unreviewed' &&
                    ' · Not yet reviewed by the community'}
                </p>
                <Button
                  onClick={() => {
                    if (unfinished) openSession(session.id);
                    else {
                      startSession(store, course.id, settings, {
                        kind: 'lesson',
                        lessonId: lesson.id,
                      });
                    }
                  }}
                >
                  {unfinished
                    ? 'Continue lesson'
                    : session
                      ? 'Practise again'
                      : 'Start lesson'}
                </Button>
              </Card>
            );
          })}
        </section>
      ))}

      {mistakes.length > 0 && (
        <section className={styles.unit}>
          <h2>Review mistakes</h2>
          <Card>
            <p>
              {mistakes.length === 1
                ? '1 exercise is worth another look.'
                : `${mistakes.length} exercises are worth another look.`}{' '}
              Get it right first time, without a hint, to clear it.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                startSession(store, course.id, settings, {
                  kind: 'review',
                  exercises: mistakes.slice(0, maxReviewLength),
                });
              }}
            >
              Review mistakes
            </Button>
          </Card>
        </section>
      )}
    </Page>
  );
}
