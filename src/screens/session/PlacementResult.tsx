import { useProgressStore } from '../../app/progressContext.ts';
import { useMessages } from '../../app/language.ts';
import { openHome } from '../../app/useHashRoute.ts';
import type { Course } from '../../domain/content/schema.ts';
import { scorePlacement } from '../../domain/learning/placement.ts';
import type { Session } from '../../domain/progress/derive.ts';
import { Button } from '../../ui/Button.tsx';
import { Koishi } from '../../ui/Koishi.tsx';
import { Page } from '../../ui/Page.tsx';
import { StepHeading } from '../../ui/StepHeading.tsx';
import styles from './steps.module.css';

interface PlacementResultProps {
  course: Course;
  session: Session;
}

/** Suggests a starting point. The learner decides whether to use it. */
export function PlacementResult({ course, session }: PlacementResultProps) {
  const store = useProgressStore();
  const { placement } = useMessages();
  const levels = scorePlacement(course, session.answers).filter(
    ({ level }) => level > 0,
  );
  return (
    <Page>
      <article className={styles.step}>
        <Koishi mood={levels.length > 0 ? 'happy' : 'calm'} />
        <StepHeading>
          {levels.length > 0 ? placement.known : placement.beginning}
        </StepHeading>
        {levels.length > 0 ? (
          <>
            <p>{placement.concepts}</p>
            <ul className={styles.list}>
              {levels.map(({ concept }) => (
                <li key={concept}>
                  {course.concepts.find(({ id }) => id === concept)?.name}
                </li>
              ))}
            </ul>
            <p className={styles.note}>{placement.note}</p>
            <div className={styles.actions}>
              <Button
                onClick={() => {
                  void store.record({
                    type: 'levels-placed',
                    language: course.id,
                    levels,
                  });
                  openHome();
                }}
              >
                {placement.skip}
              </Button>
              <Button variant="quiet" onClick={openHome}>
                {placement.fromBeginning}
              </Button>
            </div>
          </>
        ) : (
          <div className={styles.actions}>
            <Button onClick={openHome}>{placement.firstLesson}</Button>
          </div>
        )}
      </article>
    </Page>
  );
}
