import { useState } from 'react';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { useMessages } from '../app/language.ts';
import { startSession } from '../app/sessions.ts';
import { today } from '../app/today.ts';
import type { Course } from '../domain/content/schema.ts';
import { masteryKey } from '../domain/learning/mastery.ts';
import {
  practiceExercises,
  type PracticeChoice,
} from '../domain/learning/practice.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Page } from '../ui/Page.tsx';
import { SelectField } from '../ui/SelectField.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import styles from './PracticeScreen.module.css';

interface PracticeScreenProps {
  course: Course;
  settings: LearnerContext;
}

export function PracticeScreen({ course, settings }: PracticeScreenProps) {
  const store = useProgressStore();
  const { progress } = useProgress();
  const { practice, navigation, exercises: exerciseCount } = useMessages();
  const topics = course.concepts.filter(({ id }) =>
    progress.mastery.has(masteryKey(course.id, id)),
  );
  const [topic, setTopic] = useState(topics[0]?.id ?? '');

  const exercisesFor = (choice: PracticeChoice, random: () => number) =>
    practiceExercises(course, progress, settings.mode, today(), choice, random);
  const count = (choice: PracticeChoice) =>
    exercisesFor(choice, () => 0).length;
  const start = (choice: PracticeChoice) => {
    startSession(store, course.id, settings, {
      kind: 'review',
      exercises: exercisesFor(choice, Math.random),
    });
  };

  const options = [
    { choice: { kind: 'due' }, ...practice.due },
    { choice: { kind: 'mistakes' }, ...practice.mistakes },
    { choice: { kind: 'weak' }, ...practice.weak },
    { choice: { kind: 'random' }, ...practice.random },
  ] as const;

  return (
    <Page>
      <div className={styles.list}>
        <StepHeading>{navigation.practice}</StepHeading>
        {topics.length === 0 ? (
          <p>{practice.nothingYet}</p>
        ) : (
          <>
            {options.map(({ choice, title, description, empty, action }) => {
              const exercises = count(choice);
              return (
                <Card key={choice.kind}>
                  <h2>{title}</h2>
                  {exercises === 0 ? (
                    <p className={styles.soft}>{empty}</p>
                  ) : (
                    <>
                      <p>{description}</p>
                      <p className={styles.soft}>{exerciseCount(exercises)}</p>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          start(choice);
                        }}
                      >
                        {action}
                      </Button>
                    </>
                  )}
                </Card>
              );
            })}
            <Card>
              <h2>{practice.oneTopic}</h2>
              <SelectField
                label={practice.topic}
                value={topic}
                onChange={setTopic}
                options={topics.map(({ id, name }) => ({ id, label: name }))}
              />
              <Button
                variant="secondary"
                disabled={count({ kind: 'topic', concept: topic }) === 0}
                onClick={() => {
                  start({ kind: 'topic', concept: topic });
                }}
              >
                {practice.practiseTopic}
              </Button>
            </Card>
          </>
        )}
      </div>
    </Page>
  );
}
