import { useId, useState } from 'react';
import { handlerFor, type Answer } from '../../domain/exercises/registry.ts';
import type { ResolvedExercise } from '../../domain/learning/resolve.ts';
import { Button } from '../../ui/Button.tsx';
import { ExerciseInput } from '../../ui/exercises/ExerciseInput.tsx';
import { RichText } from '../../ui/RichText.tsx';
import { StepHeading } from '../../ui/StepHeading.tsx';
import { ComparisonNote } from './ComparisonNote.tsx';
import { ExplanationBody } from './ExplanationStep.tsx';
import styles from './steps.module.css';

export interface AnswerResult {
  concepts: string[];
  correct: boolean;
  attempt: number;
  assisted: boolean;
}

interface ExerciseStepProps {
  exercise: ResolvedExercise;
  familiarLanguage: string | undefined;
  /** Attempts already saved, for example before a reload. */
  previousAttempts: number;
  onAnswer: (result: AnswerResult) => void;
  onContinue: () => void;
}

type Status = 'answering' | 'wrong' | 'correct' | 'revealed';

export function ExerciseStep({
  exercise: { step, comparison, reminder },
  familiarLanguage,
  previousAttempts,
  onAnswer,
  onContinue,
}: ExerciseStepProps) {
  const handler = handlerFor(step);
  const [answer, setAnswer] = useState<Answer>(() =>
    handler.initialAnswer(step),
  );
  const [status, setStatus] = useState<Status>('answering');
  const [feedback, setFeedback] = useState<string>();
  const [help, setHelp] = useState({ hint: false, reminder: false });
  const feedbackId = useId();
  const finished = status === 'correct' || status === 'revealed';

  const check = () => {
    if (status !== 'answering' || !handler.isAnswered(step, answer)) return;
    const evaluation = handler.evaluate(step, answer);
    setStatus(evaluation.correct ? 'correct' : 'wrong');
    setFeedback(evaluation.feedback);
    onAnswer({
      concepts: step.concepts,
      correct: evaluation.correct,
      attempt: previousAttempts + 1,
      assisted: help.hint || help.reminder,
    });
  };

  const reveal = () => {
    setAnswer(handler.solution(step));
    setStatus('revealed');
  };

  return (
    <form
      className={styles.step}
      onSubmit={(event) => {
        event.preventDefault();
        check();
      }}
    >
      <StepHeading>
        <RichText text={step.prompt} inline />
      </StepHeading>
      <ExerciseInput
        exercise={step}
        answer={answer}
        onChange={setAnswer}
        disabled={status !== 'answering'}
        verdict={
          finished ? 'correct' : status === 'wrong' ? 'wrong' : undefined
        }
      />

      {help.hint && !finished && (
        <div className={styles.help}>
          <strong>Hint</strong>
          <RichText text={step.hint} />
        </div>
      )}
      {help.reminder && reminder && (
        <div className={styles.help}>
          <strong>{reminder.step.title}</strong>
          <ExplanationBody
            explanation={reminder}
            familiarLanguage={familiarLanguage}
          />
        </div>
      )}

      <div role="status" id={feedbackId}>
        {status === 'wrong' && (
          <div className={styles.feedback} data-verdict="wrong">
            <strong>Not quite</strong>
            <RichText
              text={
                feedback ??
                'Look at the code once more, or use the hint if you’re stuck.'
              }
            />
          </div>
        )}
        {finished && (
          <div
            className={styles.feedback}
            data-verdict={status === 'correct' ? 'correct' : 'revealed'}
          >
            <strong>
              {status === 'correct' ? 'Correct' : 'Here’s the answer'}
            </strong>
            <RichText text={step.explanation} />
          </div>
        )}
      </div>
      {finished && comparison && familiarLanguage && (
        <ComparisonNote comparison={comparison} language={familiarLanguage} />
      )}

      <div className={styles.actions}>
        {status === 'answering' && (
          <Button
            key="check"
            type="submit"
            disabled={!handler.isAnswered(step, answer)}
          >
            Check answer
          </Button>
        )}
        {status === 'wrong' && (
          <>
            <Button
              key="retry"
              autoFocus
              aria-describedby={feedbackId}
              onClick={() => {
                setStatus('answering');
              }}
            >
              Try again
            </Button>
            <Button variant="quiet" onClick={reveal}>
              Show answer
            </Button>
          </>
        )}
        {finished && (
          <Button
            key="continue"
            autoFocus
            aria-describedby={feedbackId}
            onClick={onContinue}
          >
            Continue
          </Button>
        )}
        {!finished && !help.hint && (
          <Button
            variant="quiet"
            onClick={() => {
              setHelp({ ...help, hint: true });
            }}
          >
            Show hint
          </Button>
        )}
        {!finished && reminder && !help.reminder && (
          <Button
            variant="quiet"
            onClick={() => {
              setHelp({ ...help, reminder: true });
            }}
          >
            Remind me
          </Button>
        )}
      </div>
    </form>
  );
}
