import { X } from 'lucide-react';
import { useState } from 'react';
import { highlights, images } from 'virtual:content';
import { reportProblemUrl } from '../app/links.ts';
import { useProgressStore } from '../app/progressContext.ts';
import { sessionSteps } from '../app/sessions.ts';
import { openHome } from '../app/useHashRoute.ts';
import { findLesson } from '../domain/content/course.ts';
import type { Course } from '../domain/content/schema.ts';
import type { Session } from '../domain/progress/derive.ts';
import { Button } from '../ui/Button.tsx';
import { HighlightsContext } from '../ui/highlightsContext.ts';
import { ImagesContext } from '../ui/imagesContext.ts';
import { Page } from '../ui/Page.tsx';
import { Stones } from '../ui/Stones.tsx';
import { ExerciseStep } from './session/ExerciseStep.tsx';
import { ExplanationStep } from './session/ExplanationStep.tsx';
import { PlacementResult } from './session/PlacementResult.tsx';
import { SessionSummary } from './session/SessionSummary.tsx';
import styles from './SessionScreen.module.css';

interface SessionScreenProps {
  course: Course;
  session: Session;
}

export function SessionScreen({ course, session }: SessionScreenProps) {
  return (
    <ImagesContext value={images[course.id] ?? {}}>
      <HighlightsContext
        value={{
          language: course.codeLanguage ?? '',
          code: highlights[course.id] ?? {},
        }}
      >
        {session.completed && session.start.content.kind === 'placement' ? (
          <PlacementResult course={course} session={session} />
        ) : session.completed ? (
          <SessionSummary course={course} session={session} />
        ) : (
          <Player course={course} session={session} />
        )}
      </HighlightsContext>
    </ImagesContext>
  );
}

function Player({ course, session }: SessionScreenProps) {
  const store = useProgressStore();
  const steps = sessionSteps(course, session);
  // After a reload, continue from the first unfinished step.
  const [index, setIndex] = useState(() => {
    const next = steps.findIndex(({ ref }) => !session.doneSteps.has(ref));
    return next === -1 ? steps.length : next;
  });
  const current = steps[index];
  const unreviewed =
    current &&
    findLesson(course, current.ref.split('/')[0] ?? '')?.review ===
      'unreviewed';

  const finish = () => {
    void store.record({ type: 'session-completed', sessionId: session.id });
  };
  const next = () => {
    if (!current) return;
    void store.record({
      type: 'step-completed',
      sessionId: session.id,
      step: current.ref,
    });
    if (index + 1 < steps.length) setIndex(index + 1);
    else finish();
  };

  return (
    <Page
      header={
        <div className={styles.bar}>
          <Button variant="quiet" onClick={openHome}>
            <X size={20} aria-hidden />
            Leave
          </Button>
          <Stones done={index} total={steps.length} label="Session progress" />
        </div>
      }
    >
      {!current ? (
        <>
          <h1>All steps done</h1>
          <Button onClick={finish}>See summary</Button>
        </>
      ) : current.step.type === 'explanation' ? (
        <ExplanationStep
          key={current.ref}
          explanation={{ ...current, step: current.step }}
          familiarLanguage={session.start.familiarLanguage}
          onContinue={next}
        />
      ) : (
        <ExerciseStep
          key={current.ref}
          exercise={{ ...current, step: current.step }}
          quiz={session.start.content.kind === 'placement'}
          familiarLanguage={session.start.familiarLanguage}
          previousAttempts={
            session.answers.filter((a) => a.exercise === current.ref).length
          }
          onAnswer={(result) => {
            void store.record({
              type: 'exercise-answered',
              sessionId: session.id,
              language: course.id,
              exercise: current.ref,
              ...result,
            });
          }}
          onContinue={next}
        />
      )}
      {current && (
        <p className={styles.report}>
          {unreviewed && 'Not yet reviewed by the community. '}
          <a
            href={reportProblemUrl(course.id, current.ref)}
            target="_blank"
            rel="noreferrer"
          >
            Report a problem
          </a>
        </p>
      )}
    </Page>
  );
}
