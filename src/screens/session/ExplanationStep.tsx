import type { ResolvedExplanation } from '../../domain/learning/resolve.ts';
import { useMessages } from '../../app/language.ts';
import { Button } from '../../ui/Button.tsx';
import { CodeBlock } from '../../ui/CodeBlock.tsx';
import { ContentText } from '../../ui/ContentText.tsx';
import { LessonImage } from '../../ui/LessonImage.tsx';
import { RichText } from '../../ui/RichText.tsx';
import { StepHeading } from '../../ui/StepHeading.tsx';
import { ComparisonNote } from './ComparisonNote.tsx';
import styles from './steps.module.css';

interface ExplanationStepProps {
  explanation: ResolvedExplanation;
  familiarLanguage: string | undefined;
  onContinue: () => void;
}

export function ExplanationStep({
  explanation,
  familiarLanguage,
  onContinue,
}: ExplanationStepProps) {
  const messages = useMessages();
  return (
    <article className={styles.step}>
      <StepHeading>
        <ContentText>{explanation.step.title}</ContentText>
      </StepHeading>
      <ExplanationBody
        explanation={explanation}
        familiarLanguage={familiarLanguage}
      />
      <div className={styles.actions}>
        <Button onClick={onContinue}>{messages.continue}</Button>
      </div>
    </article>
  );
}

export function ExplanationBody({
  explanation: { step, comparison },
  familiarLanguage,
}: Omit<ExplanationStepProps, 'onContinue'>) {
  return (
    <>
      <RichText text={step.body} />
      {step.image && <LessonImage image={step.image} />}
      {step.snippet && <CodeBlock code={step.snippet.code} />}
      {comparison && familiarLanguage && (
        <ComparisonNote comparison={comparison} language={familiarLanguage} />
      )}
    </>
  );
}
