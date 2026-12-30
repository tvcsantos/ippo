import { downloadBackup } from '../app/backupFile.ts';
import { useInstallOption } from '../app/install.ts';
import { repositoryUrl } from '../app/links.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { formatDate } from '../app/today.ts';
import type { Course } from '../domain/content/schema.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { dailyGoals } from '../domain/progress/events.ts';
import { Button } from '../ui/Button.tsx';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { Page } from '../ui/Page.tsx';
import { Section } from '../ui/Section.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { GoalField } from './GoalField.tsx';
import {
  initialModeChoice,
  languageSettings,
  ModeFields,
} from './ModeFields.tsx';
import { ImportBackup } from './settings/ImportBackup.tsx';
import { InstallInstructions } from './settings/InstallInstructions.tsx';
import styles from './SettingsScreen.module.css';

interface SettingsScreenProps {
  course: Course;
  settings: LearnerContext;
}

export function SettingsScreen({ course, settings }: SettingsScreenProps) {
  const store = useProgressStore();
  const { progress, preferences, device } = useProgress();
  const install = useInstallOption();

  return (
    <Page>
      <StepHeading>Settings</StepHeading>

      <Section title="Learning">
        <div className={styles.fields}>
          <ModeFields
            course={course}
            value={{
              mode: settings.mode,
              familiar: settings.familiarLanguage ?? initialModeChoice.familiar,
            }}
            onChange={({ mode, familiar }) => {
              if (!mode) return;
              void store.updatePreferences({
                languages: {
                  ...preferences.languages,
                  [course.id]: languageSettings(mode, familiar),
                },
              });
            }}
          />
          <GoalField
            value={dailyGoals.find((g) => g === progress.dailyGoal) ?? null}
            onChange={(sessionsPerDay) => {
              void store.record({ type: 'goal-changed', sessionsPerDay });
            }}
          />
        </div>
      </Section>

      <Section title="Appearance">
        <div className={styles.fields}>
          <ChoiceGroup
            legend="Theme"
            name="theme"
            inline
            value={preferences.theme}
            onChange={(theme) => void store.updatePreferences({ theme })}
            options={[
              { id: 'system', label: 'Same as device' },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ]}
          />
          <ChoiceGroup
            legend="Text size"
            name="text"
            inline
            value={preferences.text}
            onChange={(text) => void store.updatePreferences({ text })}
            options={[
              { id: 'standard', label: 'Standard' },
              { id: 'large', label: 'Large' },
            ]}
          />
          <ChoiceGroup
            legend="Movement"
            name="motion"
            inline
            value={preferences.motion}
            onChange={(motion) => void store.updatePreferences({ motion })}
            options={[
              { id: 'system', label: 'Same as device' },
              { id: 'reduced', label: 'Reduced' },
            ]}
          />
          <ChoiceGroup
            legend="XP, levels and streaks"
            name="gamification"
            inline
            value={preferences.gamification ? 'show' : 'hide'}
            onChange={(choice) =>
              void store.updatePreferences({ gamification: choice === 'show' })
            }
            options={[
              { id: 'show', label: 'Show' },
              { id: 'hide', label: 'Hide' },
            ]}
            note="Hiding them doesn’t change your progress."
          />
        </div>
      </Section>

      <Section
        title="Backup"
        note="Your progress is stored only in this browser. Use a backup file to keep it safe or move it to another device."
      >
        <div>
          <Button
            variant="secondary"
            onClick={() => {
              downloadBackup(store);
            }}
          >
            Download backup
          </Button>
        </div>
        {device.lastBackupOn && (
          <p className={styles.soft}>
            Last backup: {formatDate(device.lastBackupOn)}
          </p>
        )}
        <ImportBackup />
      </Section>

      <Section title="Install">
        <InstallInstructions option={install} />
      </Section>

      <Section title="About">
        <p>
          Ippo is free and open source. It has no ads, accounts or tracking.{' '}
          <a href={repositoryUrl}>See the project on GitHub.</a>
        </p>
      </Section>
    </Page>
  );
}
