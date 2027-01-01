import { X } from 'lucide-react';
import { useState } from 'react';
import type { CourseAssets } from 'virtual:content';
import { useLanguage } from '../app/language.ts';
import { reportProblemUrl } from '../app/links.ts';
import { useProgressStore } from '../app/progressContext.ts';
import { sessionSteps } from '../app/sessions.ts';
import { openHome } from '../app/useHashRoute.ts';
import { findLesson, lessonLocale } from '../domain/content/course.ts';
import type { Course } from '../domain/content/schema.ts';
import { isOutOfReach } from '../domain/learning/placement.ts';
import type { Session } from '../domain/progress/derive.ts';
import { ContentLocaleContext } from '../ui/ContentText.tsx';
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

export function SessionScreen({
  course,
  assets,
  session,
}: SessionScreenProps & { assets: CourseAssets }) {
  return (
    <ImagesContext value={assets.images}>
      <HighlightsContext
        value={{
          language: course.codeLanguage ?? '',
          code: assets.highlights,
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
  const { locale, messages } = useLanguage();
  const { session: texts } = messages;
  const steps = sessionSteps(course, session);
  const isQuiz = session.start.content.kind === 'placement';
  /** The next question in the quiz that isn't out of reach, or the end. */
  const questionFrom = (
    start: number,
    answers: Parameters<typeof isOutOfReach>[2],
  ) => {
    const next = steps.findIndex(
      ({ step }, position) =>
        position >= start &&
        step.type !== 'explanation' &&
        !isOutOfReach(course, step.concepts, answers),
    );
    return next === -1 ? steps.length : next;
  };
  // After a reload, continue from the first unfinished step. A quiz continues
  // after the last answer, because it may have left out earlier questions.
  const [index, setIndex] = useState(() => {
    const isDone = ({ ref }: { ref: string }) => session.doneSteps.has(ref);
    if (isQuiz)
      return questionFrom(steps.findLastIndex(isDone) + 1, session.answers);
    const next = steps.findIndex((step) => !isDone(step));
    return next === -1 ? steps.length : next;
  });
  const current = steps[index];
  const lessonId = current?.ref.split('/')[0] ?? '';
  const written = lessonLocale(course, lessonId);
  const notes = [
    ...(written === locale ? [] : [messages.language.lessonInEnglish]),
    ...(findLesson(course, lessonId)?.review === 'unreviewed'
      ? [messages.lesson.unreviewed]
      : []),
  ];

  const finish = () => {
    void store.record({ type: 'session-completed', sessionId: session.id });
  };
  const goTo = (position: number) => {
    if (position < steps.length) setIndex(position);
    else finish();
  };
  const next = () => {
    if (!current) return;
    void store.record({
      type: 'step-completed',
      sessionId: session.id,
      step: current.ref,
    });
    goTo(index + 1);
  };

  return (
    <Page
      header={
        <div className={styles.bar}>
          <Button variant="quiet" onClick={openHome}>
            <X size={20} aria-hidden />
            {texts.leave}
          </Button>
          <Stones done={index} total={steps.length} label={texts.progress} />
        </div>
      }
    >
      <ContentLocaleContext value={written}>
        {!current ? (
          <>
            <h1>{texts.allDone}</h1>
            <Button onClick={finish}>{texts.seeSummary}</Button>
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
            quiz={isQuiz}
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
              if (isQuiz) {
                goTo(questionFrom(index + 1, [...session.answers, result]));
              }
            }}
            onContinue={next}
          />
        )}
      </ContentLocaleContext>
      {current && (
        <p className={styles.report}>
          {notes.map((note) => `${note}. `)}
          <a
            href={reportProblemUrl(course.id, current.ref, written)}
            target="_blank"
            rel="noreferrer"
          >
            {texts.report}
          </a>
        </p>
      )}
    </Page>
  );
}
