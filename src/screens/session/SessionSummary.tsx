import { useProgress } from '../../app/progressContext.ts';
import { useMessages } from '../../app/language.ts';
import { currentMoment } from '../../app/today.ts';
import { openHome } from '../../app/useHashRoute.ts';
import { findExercise, lessonLocale } from '../../domain/content/course.ts';
import type { Course } from '../../domain/content/schema.ts';
import { dailyGoalOn, streaks } from '../../domain/gamification/daily.ts';
import {
  summariseSession,
  type Session,
} from '../../domain/progress/derive.ts';
import { Button } from '../../ui/Button.tsx';
import { ContentLocaleContext } from '../../ui/ContentText.tsx';
import { Koishi } from '../../ui/Koishi.tsx';
import { Page } from '../../ui/Page.tsx';
import { RichText } from '../../ui/RichText.tsx';
import { StepHeading } from '../../ui/StepHeading.tsx';
import styles from './steps.module.css';

interface SessionSummaryProps {
  course: Course;
  session: Session;
}

export function SessionSummary({ course, session }: SessionSummaryProps) {
  const { progress, preferences } = useProgress();
  const messages = useMessages();
  const { session: texts } = messages;
  const now = currentMoment();
  const streak = streaks(progress, now).current;
  const earned = progress.xp.bySession.get(session.id) ?? 0;
  const summary = summariseSession(session);
  const concepts = course.concepts.filter(({ id }) =>
    summary.concepts.includes(id),
  );
  const mistakes = summary.mistakes.flatMap((ref) => {
    const found = findExercise(course, ref);
    return found
      ? [
          {
            ref,
            prompt: found.exercise.prompt,
            locale: lessonLocale(course, found.lesson.id),
          },
        ]
      : [];
  });
  const isLesson = session.start.content.kind === 'lesson';

  return (
    <Page>
      <article className={styles.step}>
        <Koishi mood="happy" hop={isLesson} size={128} />
        <StepHeading>
          {isLesson ? texts.lessonComplete : texts.reviewComplete}
        </StepHeading>
        <p className={styles.lead}>
          {texts.rightFirstTime(summary.correctFirstTime, summary.exercises)}
        </p>
        {preferences.gamification && earned > 0 && (
          <p>
            {texts.earned(earned)}
            {streak > 1 && ` · ${messages.streak(streak)}`}
          </p>
        )}
        {dailyGoalOn(progress, now.date).reached && (
          <p>{messages.dailyGoalReached}</p>
        )}
        <section>
          <h2>{texts.practised}</h2>
          <ul className={styles.list}>
            {concepts.map((concept) => (
              <li key={concept.id}>
                <strong>{concept.name}.</strong> {concept.summary}
              </li>
            ))}
          </ul>
        </section>
        {mistakes.length > 0 && (
          <section>
            <h2>{texts.mistakes}</h2>
            <ul className={styles.list}>
              {mistakes.map(({ ref, prompt, locale }) => (
                <li key={ref}>
                  <ContentLocaleContext value={locale}>
                    <RichText text={prompt} inline />
                  </ContentLocaleContext>
                </li>
              ))}
            </ul>
            <p className={styles.note}>{texts.mistakesNote}</p>
          </section>
        )}
        <div className={styles.actions}>
          <Button onClick={openHome}>{texts.backToHome}</Button>
        </div>
      </article>
    </Page>
  );
}
