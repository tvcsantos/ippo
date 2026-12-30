import { useProgress } from '../../app/progressContext.ts';
import { findExercise } from '../../app/sessions.ts';
import { openHome } from '../../app/useHashRoute.ts';
import type { Course } from '../../domain/content/schema.ts';
import {
  summariseSession,
  type Session,
} from '../../domain/progress/derive.ts';
import { Button } from '../../ui/Button.tsx';
import { Page } from '../../ui/Page.tsx';
import { RichText } from '../../ui/RichText.tsx';
import { StepHeading } from '../../ui/StepHeading.tsx';
import styles from './steps.module.css';

interface SessionSummaryProps {
  course: Course;
  session: Session;
}

export function SessionSummary({ course, session }: SessionSummaryProps) {
  const { xp } = useProgress().progress;
  const earned = xp.bySession.get(session.id) ?? 0;
  const summary = summariseSession(session);
  const concepts = course.concepts.filter(({ id }) =>
    summary.concepts.includes(id),
  );
  const mistakes = summary.mistakes.flatMap((ref) => {
    const found = findExercise(course, ref);
    return found ? [{ ref, prompt: found.exercise.prompt }] : [];
  });
  const isLesson = session.start.content.kind === 'lesson';

  return (
    <Page>
      <article className={styles.step}>
        <StepHeading>
          {isLesson ? 'Lesson complete' : 'Review complete'}
        </StepHeading>
        <p className={styles.lead}>
          {summary.correctFirstTime} of {summary.exercises} right first time
        </p>
        {earned > 0 && <p>{earned} XP earned</p>}
        <section>
          <h2>What you practised</h2>
          <ul className={styles.list}>
            {concepts.map((concept) => (
              <li key={concept.id}>
                <strong>{concept.name}.</strong> {concept.summary}
              </li>
            ))}
          </ul>
        </section>
        {mistakes.length > 0 && (
          <section>
            <h2>Worth another look</h2>
            <ul className={styles.list}>
              {mistakes.map(({ ref, prompt }) => (
                <li key={ref}>
                  <RichText text={prompt} inline />
                </li>
              ))}
            </ul>
            <p className={styles.note}>You can review these from home.</p>
          </section>
        )}
        <div className={styles.actions}>
          <Button onClick={openHome}>Back to home</Button>
        </div>
      </article>
    </Page>
  );
}
