import { Check, Play, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { useMessages } from '../app/language.ts';
import { startSession } from '../app/sessions.ts';
import { today } from '../app/today.ts';
import { courseLocale, lessonLocale } from '../domain/content/course.ts';
import type { Course } from '../domain/content/schema.ts';
import {
  lessonStates,
  recommendNextStep,
  type LessonState,
} from '../domain/learning/path.ts';
import type { Messages } from '../messages/index.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { sessionsOf } from '../domain/progress/derive.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { ContentText } from '../ui/ContentText.tsx';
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
  const { path } = useMessages();
  const states = lessonStates(course, progress, today());
  const next = recommendNextStep(course, progress, settings.mode, today());
  const [open, setOpen] = useState<string | undefined>(
    'lesson' in next ? next.lesson.id : undefined,
  );
  const isNew = sessionsOf(progress, course.id).length === 0;

  return (
    <Page>
      <StepHeading>{path.title(course.name)}</StepHeading>
      {course.units.map((unit) => (
        <Section
          key={unit.id}
          title={unit.title}
          note={unit.summary}
          lang={courseLocale(course)}
        >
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
          title={path.quiz(course.name)}
          note={path.quizNote(course.placement.length)}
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
              {path.takeQuiz}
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
  const { path } = useMessages();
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
          <strong>
            <ContentText locale={lessonLocale(rest.course, lesson.id)}>
              {lesson.title}
            </ContentText>
          </strong>
          <span className={styles.status}>{describe(state, path)}</span>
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

function describe(
  { status, completed, reviewDue }: LessonState,
  path: Messages['path'],
): string {
  if (status === 'in-progress') return path.inProgress;
  if (reviewDue) return path.reviewDue;
  if (completed) return path.completed;
  if (status === 'known') return path.known;
  return status === 'available' ? path.available : path.needsPrerequisites;
}
