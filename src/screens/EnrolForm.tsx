import { useState } from 'react';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { startSession } from '../app/sessions.ts';
import { openHome } from '../app/useHashRoute.ts';
import type { Course, LearningMode } from '../domain/content/schema.ts';
import { Button } from '../ui/Button.tsx';
import styles from './EnrolForm.module.css';
import { GoalField, type Goal } from './GoalField.tsx';
import {
  initialModeChoice,
  languageSettings,
  ModeFields,
} from './ModeFields.tsx';

interface EnrolFormProps {
  course: Course;
  /** Asks for a daily goal and offers to skip, for a first visit. */
  firstVisit?: boolean;
}

/** Starts a course, with a quiz first if the learner knows some of it. */
export function EnrolForm({ course, firstVisit = false }: EnrolFormProps) {
  const store = useProgressStore();
  const { preferences } = useProgress();
  const [choice, setChoice] = useState(initialModeChoice);
  const [goal, setGoal] = useState<Goal>(1);
  const { mode, familiar } = choice;

  const enrol = (chosen: LearningMode, withQuiz = false) => {
    const settings = languageSettings(chosen, familiar);
    if (firstVisit) {
      void store.record({ type: 'goal-changed', sessionsPerDay: goal });
    }
    void store.updatePreferences({
      currentLanguage: course.id,
      languages: { ...preferences.languages, [course.id]: settings },
    });
    if (withQuiz) {
      startSession(store, course.id, settings, {
        kind: 'placement',
        exercises: course.placement,
      });
    } else openHome();
  };

  const questions = course.placement.length;
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        if (mode) enrol(mode);
      }}
    >
      <ModeFields course={course} value={choice} onChange={setChoice} />
      {firstVisit && <GoalField value={goal} onChange={setGoal} />}
      <div className={styles.actions}>
        <Button type="submit" disabled={!mode}>
          Start learning
        </Button>
        {mode && mode !== 'scratch' && questions > 0 && (
          <>
            <p>
              Already know some {course.name}? Answer {questions} questions to
              skip what you know.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                enrol(mode, true);
              }}
            >
              Take the quiz first
            </Button>
          </>
        )}
        {firstVisit && !mode && (
          <Button
            variant="quiet"
            onClick={() => {
              enrol('scratch');
            }}
          >
            Skip and start from scratch
          </Button>
        )}
      </div>
    </form>
  );
}
