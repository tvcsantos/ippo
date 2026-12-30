import { useProgressStore } from '../../app/progressContext.ts';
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
  const levels = scorePlacement(course, session.answers).filter(
    ({ level }) => level > 0,
  );
  return (
    <Page>
      <article className={styles.step}>
        <Koishi mood={levels.length > 0 ? 'happy' : 'calm'} />
        <StepHeading>
          {levels.length > 0
            ? 'You already know some of this'
            : 'The beginning is a good place to start'}
        </StepHeading>
        {levels.length > 0 ? (
          <>
            <p>Ippo can start you further along with these concepts:</p>
            <ul className={styles.list}>
              {levels.map(({ concept }) => (
                <li key={concept}>
                  {course.concepts.find(({ id }) => id === concept)?.name}
                </li>
              ))}
            </ul>
            <p className={styles.note}>
              Every lesson stays open, so you can always go back.
            </p>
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
                Skip what I know
              </Button>
              <Button variant="quiet" onClick={openHome}>
                Start from the beginning
              </Button>
            </div>
          </>
        ) : (
          <div className={styles.actions}>
            <Button onClick={openHome}>Go to the first lesson</Button>
          </div>
        )}
      </article>
    </Page>
  );
}
