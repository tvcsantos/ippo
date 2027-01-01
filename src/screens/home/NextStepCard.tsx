import { useProgress, useProgressStore } from '../../app/progressContext.ts';
import { useMessages } from '../../app/language.ts';
import { startSession } from '../../app/sessions.ts';
import { formatDate, today } from '../../app/today.ts';
import { openRoute } from '../../app/useHashRoute.ts';
import { lessonLocale } from '../../domain/content/course.ts';
import type { Course } from '../../domain/content/schema.ts';
import { lessonStates, recommendNextStep } from '../../domain/learning/path.ts';
import type { LearnerContext } from '../../domain/learning/resolve.ts';
import { Button } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { ContentText } from '../../ui/ContentText.tsx';
import { LessonDetails } from '../LessonDetails.tsx';

interface NextStepCardProps {
  course: Course;
  settings: LearnerContext;
}

/** The one thing to do next, and why. */
export function NextStepCard({ course, settings }: NextStepCardProps) {
  const store = useProgressStore();
  const { progress } = useProgress();
  const messages = useMessages();
  const { home } = messages;
  const next = recommendNextStep(course, progress, settings.mode, today());

  if (next.kind === 'review') {
    const names = course.concepts
      .filter(({ id }) => next.concepts.some(({ concept }) => concept === id))
      .map(({ name }) => name);
    return (
      <Card>
        <h2>{home.review}</h2>
        <p>{home.reviewReason(next.exercises.length, names.join(', '))}</p>
        <Button
          onClick={() => {
            startSession(store, course.id, settings, {
              kind: 'review',
              exercises: next.exercises,
            });
          }}
        >
          {home.startReview}
        </Button>
      </Card>
    );
  }

  if (next.kind === 'up-to-date') {
    return (
      <Card>
        <h2>{home.upToDate}</h2>
        <p>
          {next.nextReview
            ? home.nextReview(formatDate(next.nextReview, messages))
            : home.noMoreLessons}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            openRoute({ name: 'practice' });
          }}
        >
          {home.choosePractice}
        </Button>
      </Card>
    );
  }

  const state = lessonStates(course, progress, today()).find(
    ({ lesson }) => lesson.id === next.lesson.id,
  );
  return (
    state && (
      <Card>
        <h2>
          <ContentText locale={lessonLocale(course, next.lesson.id)}>
            {next.lesson.title}
          </ContentText>
        </h2>
        <LessonDetails course={course} settings={settings} state={state} />
      </Card>
    )
  );
}
