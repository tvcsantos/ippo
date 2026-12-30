import { useProgress, useProgressStore } from '../../app/progressContext.ts';
import { startSession } from '../../app/sessions.ts';
import { formatDate, today } from '../../app/today.ts';
import { openRoute } from '../../app/useHashRoute.ts';
import type { Course } from '../../domain/content/schema.ts';
import { lessonStates, recommendNextStep } from '../../domain/learning/path.ts';
import type { LearnerContext } from '../../domain/learning/resolve.ts';
import { Button } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { LessonDetails } from '../LessonDetails.tsx';

interface NextStepCardProps {
  course: Course;
  settings: LearnerContext;
}

/** The one thing to do next, and why. */
export function NextStepCard({ course, settings }: NextStepCardProps) {
  const store = useProgressStore();
  const { progress } = useProgress();
  const next = recommendNextStep(course, progress, settings.mode, today());

  if (next.kind === 'review') {
    const names = course.concepts
      .filter(({ id }) => next.concepts.some(({ concept }) => concept === id))
      .map(({ name }) => name);
    const count = next.exercises.length;
    return (
      <Card>
        <h2>Time to review</h2>
        <p>
          {count === 1 ? '1 exercise' : `${count} exercises`} to help you
          remember: {names.join(', ')}.
        </p>
        <Button
          onClick={() => {
            startSession(store, course.id, settings, {
              kind: 'review',
              exercises: next.exercises,
            });
          }}
        >
          Start review
        </Button>
      </Card>
    );
  }

  if (next.kind === 'up-to-date') {
    return (
      <Card>
        <h2>You’re up to date</h2>
        <p>
          {next.nextReview
            ? `Your next review is on ${formatDate(next.nextReview)}. Until then, you can practise anything you like.`
            : 'There are no more lessons yet. You can practise anything you like.'}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            openRoute({ name: 'practice' });
          }}
        >
          Choose practice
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
        <h2>{next.lesson.title}</h2>
        <LessonDetails course={course} settings={settings} state={state} />
      </Card>
    )
  );
}
