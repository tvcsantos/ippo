import { Check, Play, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { startSession } from '../app/sessions.ts';
import { today } from '../app/today.ts';
import type { Course } from '../domain/content/schema.ts';
import {
  lessonStates,
  recommendNextStep,
  type LessonState,
} from '../domain/learning/path.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { sessionsOf } from '../domain/progress/derive.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Page } from '../ui/Page.tsx';
import { Section } from '../ui/Section.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { LessonDetails } from './LessonDetails.tsx';
import styles from './PathScreen.module.css';

interface PathScreenProps {
  course: Course;
  settings: LearnerContext;
}

/** Every lesson as a stepping stone. */
export function PathScreen({ course, settings }: PathScreenProps) {
  const store = useProgressStore();
  const { progress } = useProgress();
  const states = lessonStates(course, progress, today());
  const next = recommendNextStep(course, progress, settings.mode, today());
  const [open, setOpen] = useState<string | undefined>(
    'lesson' in next ? next.lesson.id : undefined,
  );
  const isNew = sessionsOf(progress, course.id).length === 0;

  return (
    <Page>
      <StepHeading>{course.name} path</StepHeading>
      {course.units.map((unit) => (
        <Section key={unit.id} title={unit.title} note={unit.summary}>
          <ol className={styles.path}>
            {unit.lessons.map((lesson) => {
              const state = states.find((s) => s.lesson.id === lesson.id);
              return (
                state && (
                  <PathStone
                    key={lesson.id}
                    state={state}
                    open={open === lesson.id}
                    onToggle={() => {
                      setOpen(open === lesson.id ? undefined : lesson.id);
                    }}
                    course={course}
                    settings={settings}
                  />
                )
              );
            })}
          </ol>
        </Section>
      ))}
      {isNew && course.placement.length > 0 && (
        <Section
          title={`Know some ${course.name} already?`}
          note={`Answer ${course.placement.length} questions to skip what you know.`}
        >
          <div>
            <Button
              variant="secondary"
              onClick={() => {
                startSession(store, course.id, settings, {
                  kind: 'placement',
                  exercises: course.placement,
                });
              }}
            >
              Take the quiz
            </Button>
          </div>
        </Section>
      )}
    </Page>
  );
}

interface PathStoneProps extends PathScreenProps {
  state: LessonState;
  open: boolean;
  onToggle: () => void;
}

function PathStone({ state, open, onToggle, ...rest }: PathStoneProps) {
  const id = useId();
  const { lesson, status, completed, reviewDue } = state;
  const Icon = reviewDue
    ? RotateCcw
    : completed || status === 'known'
      ? Check
      : status === 'needs-prerequisites'
        ? undefined
        : Play;
  return (
    <li>
      <button
        type="button"
        className={styles.lesson}
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
      >
        <span
          className={styles.stone}
          data-status={completed ? 'completed' : status}
        >
          {Icon && <Icon size={22} aria-hidden />}
        </span>
        <span>
          <strong>{lesson.title}</strong>
          <span className={styles.status}>{describe(state)}</span>
        </span>
      </button>
      <div id={id} hidden={!open} className={styles.details}>
        <Card>
          <LessonDetails {...rest} state={state} />
        </Card>
      </div>
    </li>
  );
}

function describe({ status, completed, reviewDue }: LessonState): string {
  if (status === 'in-progress') return 'In progress';
  if (reviewDue) return 'Completed, review due';
  if (completed) return 'Completed';
  if (status === 'known') return 'You know this already';
  return status === 'available' ? 'Ready to start' : 'Builds on other lessons';
}
