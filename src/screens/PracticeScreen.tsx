import { useState } from 'react';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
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

  const options: {
    choice: PracticeChoice;
    title: string;
    description: string;
    empty: string;
    action: string;
  }[] = [
    {
      choice: { kind: 'due' },
      title: 'Due reviews',
      description: 'Concepts you’re about to forget.',
      empty: 'Nothing is due today.',
      action: 'Start due reviews',
    },
    {
      choice: { kind: 'mistakes' },
      title: 'Mistakes',
      description:
        'Get each one right first time, without a hint, to clear it.',
      empty: 'No mistakes to put right.',
      action: 'Review mistakes',
    },
    {
      choice: { kind: 'weak' },
      title: 'Weak concepts',
      description: 'What you know least, first.',
      empty: 'No weak concepts right now.',
      action: 'Strengthen weak concepts',
    },
    {
      choice: { kind: 'random' },
      title: 'Mixed',
      description: 'A surprise from everything you’ve learned.',
      empty: '',
      action: 'Start mixed practice',
    },
  ];

  return (
    <Page>
      <div className={styles.list}>
        <StepHeading>Practice</StepHeading>
        {topics.length === 0 ? (
          <p>
            Practice uses what you’ve already learned. Finish your first lesson,
            then come back here.
          </p>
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
                      <p className={styles.soft}>
                        {exercises === 1
                          ? '1 exercise'
                          : `${exercises} exercises`}
                      </p>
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
              <h2>One topic</h2>
              <SelectField
                label="Topic"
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
                Practise topic
              </Button>
            </Card>
          </>
        )}
      </div>
    </Page>
  );
}
