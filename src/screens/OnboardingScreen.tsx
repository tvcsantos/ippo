import { useState } from 'react';
import { courses } from '../app/content.ts';
import { useProgressStore } from '../app/progressContext.ts';
import { comparisonLanguages } from '../domain/content/course.ts';
import {
  familiarLanguages,
  languageName,
} from '../domain/content/languages.ts';
import { learningModes, type LearningMode } from '../domain/content/schema.ts';
import { dailyGoals } from '../domain/progress/events.ts';
import { Button } from '../ui/Button.tsx';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { Page } from '../ui/Page.tsx';
import { modeDescriptions } from './modes.ts';
import styles from './OnboardingScreen.module.css';

export function OnboardingScreen() {
  const store = useProgressStore();
  const [mode, setMode] = useState<LearningMode | null>(null);
  const [familiar, setFamiliar] = useState('kotlin');
  const [goal, setGoal] = useState<(typeof dailyGoals)[number]>(1);
  const course = courses[0];
  if (!course) return null;

  const compared = comparisonLanguages(course);
  const start = () => {
    if (!mode) return;
    void store.record({ type: 'goal-changed', sessionsPerDay: goal });
    void store.savePreferences({
      currentLanguage: course.id,
      languages: {
        [course.id]: {
          mode,
          ...(mode === 'transition' && { familiarLanguage: familiar }),
        },
      },
    });
  };

  return (
    <Page>
      <header className={styles.header}>
        <h1>
          Ippo <span lang="ja">一歩</span>
        </h1>
        <p>
          Learn {course.name} one small step at a time. You can start right
          away, and your progress stays on this device.
        </p>
      </header>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
      >
        <ChoiceGroup
          legend={`How do you want to learn ${course.name}?`}
          name="mode"
          value={mode}
          onChange={setMode}
          options={learningModes.map((id) => ({
            id,
            label: modeDescriptions[id].name,
            description: modeDescriptions[id].description,
          }))}
        />
        {mode === 'transition' && (
          <div className={styles.field}>
            <label htmlFor="familiar">Which language do you know best?</label>
            <select
              id="familiar"
              value={familiar}
              onChange={(event) => {
                setFamiliar(event.target.value);
              }}
            >
              {Object.entries(familiarLanguages).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            {!compared.includes(familiar) && (
              <p>
                There are no {languageName(familiar)} comparisons yet, so you’ll
                see the standard explanations. Available now:{' '}
                {compared.map(languageName).join(', ')}.
              </p>
            )}
          </div>
        )}
        <ChoiceGroup
          legend="How much do you want to do each day?"
          name="goal"
          value={goal}
          onChange={setGoal}
          options={dailyGoals.map((count) => ({
            id: count,
            label: count === 1 ? '1 session' : `${count} sessions`,
          }))}
          inline
          note="A session is one lesson or one review, usually under 10 minutes."
        />
        <Button type="submit" disabled={!mode}>
          Start learning
        </Button>
      </form>
    </Page>
  );
}
