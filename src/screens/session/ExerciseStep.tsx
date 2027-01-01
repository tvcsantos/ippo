import { BookOpen, CircleCheck, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { useMessages } from '../../app/language.ts';
import {
  handlerFor,
  type Answer,
  type Evaluation,
} from '../../domain/exercises/registry.ts';
import type { ResolvedExercise } from '../../domain/learning/resolve.ts';
import { Button } from '../../ui/Button.tsx';
import { ContentText } from '../../ui/ContentText.tsx';
import { ExerciseInput } from '../../ui/exercises/ExerciseInput.tsx';
import { LessonImage } from '../../ui/LessonImage.tsx';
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
  /** One attempt, without help or feedback. */
  quiz?: boolean;
  onAnswer: (result: AnswerResult) => void;
  onContinue: () => void;
}

type Status = 'answering' | 'wrong' | 'correct' | 'revealed';

export function ExerciseStep({
  exercise: { step, comparison, reminder },
  familiarLanguage,
  previousAttempts,
  quiz = false,
  onAnswer,
  onContinue,
}: ExerciseStepProps) {
  const messages = useMessages();
  const { exercise: texts } = messages;
  const handler = handlerFor(step);
  const [answer, setAnswer] = useState<Answer>(() =>
    handler.initialAnswer(step),
  );
  const [status, setStatus] = useState<Status>('answering');
  const [evaluation, setEvaluation] = useState<Evaluation>();
  const [help, setHelp] = useState({ hint: false, reminder: false });
  const feedbackId = useId();
  const finished = status === 'correct' || status === 'revealed';

  const check = () => {
    if (status !== 'answering' || !handler.isAnswered(step, answer)) return;
    const result = handler.evaluate(step, answer);
    onAnswer({
      concepts: step.concepts,
      correct: result.correct,
      attempt: previousAttempts + 1,
      assisted: help.hint || help.reminder,
    });
    if (quiz) {
      onContinue();
      return;
    }
    setStatus(result.correct ? 'correct' : 'wrong');
    setEvaluation(result);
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
      {step.image && <LessonImage image={step.image} />}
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
          <strong className={styles.label}>
            <Lightbulb size={20} aria-hidden />
            {texts.hint}
          </strong>
          <RichText text={step.hint} />
        </div>
      )}
      {help.reminder && reminder && (
        <div className={styles.help}>
          <strong className={styles.label}>
            <BookOpen size={20} aria-hidden />
            <ContentText>{reminder.step.title}</ContentText>
          </strong>
          <ExplanationBody
            explanation={reminder}
            familiarLanguage={familiarLanguage}
          />
        </div>
      )}

      <div role="status" id={feedbackId}>
        {status === 'wrong' && (
          <div className={styles.feedback} data-verdict="wrong">
            <strong className={styles.label}>
              <RotateCcw size={20} aria-hidden />
              {texts.wrong}
            </strong>
            {evaluation?.feedback ? (
              <RichText text={evaluation.feedback} />
            ) : (
              <p>
                {evaluation?.remark
                  ? texts.remark(evaluation.remark)
                  : texts.wrongCode}
              </p>
            )}
          </div>
        )}
        {finished && (
          <div
            className={styles.feedback}
            data-verdict={status === 'correct' ? 'correct' : 'revealed'}
          >
            <strong className={styles.label}>
              {status === 'correct' ? (
                <CircleCheck size={20} aria-hidden />
              ) : (
                <Eye size={20} aria-hidden />
              )}
              {status === 'correct' ? texts.correct : texts.answer}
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
            {quiz ? texts.next : texts.check}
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
              {messages.tryAgain}
            </Button>
            <Button variant="quiet" onClick={reveal}>
              {texts.showAnswer}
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
            {messages.continue}
          </Button>
        )}
        {quiz && (
          <Button
            variant="quiet"
            onClick={() => {
              onAnswer({
                concepts: step.concepts,
                correct: false,
                attempt: previousAttempts + 1,
                assisted: false,
              });
              onContinue();
            }}
          >
            {texts.dontKnow}
          </Button>
        )}
        {!quiz && !finished && !help.hint && (
          <Button
            variant="quiet"
            onClick={() => {
              setHelp({ ...help, hint: true });
            }}
          >
            {texts.showHint}
          </Button>
        )}
        {!quiz && !finished && reminder && !help.reminder && (
          <Button
            variant="quiet"
            onClick={() => {
              setHelp({ ...help, reminder: true });
            }}
          >
            {texts.remind}
          </Button>
        )}
      </div>
    </form>
  );
}
