import { downloadBackup } from '../app/backupFile.ts';
import { useMessages } from '../app/language.ts';
import { useInstallOption } from '../app/install.ts';
import { repositoryUrl } from '../app/links.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { formatDate } from '../app/today.ts';
import type { CourseSummary } from '../domain/content/schema.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { dailyGoals } from '../domain/progress/events.ts';
import { Button } from '../ui/Button.tsx';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { Page } from '../ui/Page.tsx';
import { Section } from '../ui/Section.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import { LanguageField } from './LanguageField.tsx';
import { GoalField } from './GoalField.tsx';
import {
  initialModeChoice,
  courseSettings,
  ModeFields,
} from './ModeFields.tsx';
import { ImportBackup } from './settings/ImportBackup.tsx';
import { InstallInstructions } from './settings/InstallInstructions.tsx';
import styles from './SettingsScreen.module.css';

interface SettingsScreenProps {
  course: CourseSummary;
  settings: LearnerContext;
}

export function SettingsScreen({ course, settings }: SettingsScreenProps) {
  const store = useProgressStore();
  const { progress, preferences, device } = useProgress();
  const install = useInstallOption();
  const messages = useMessages();
  const texts = messages.settings;

  return (
    <Page>
      <StepHeading>{messages.navigation.settings}</StepHeading>

      <Section title={texts.learning}>
        <div className={styles.fields}>
          <LanguageField />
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
                  [course.id]: courseSettings(mode, familiar),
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

      <Section title={texts.appearance}>
        <div className={styles.fields}>
          <ChoiceGroup
            legend={texts.theme}
            name="theme"
            inline
            value={preferences.theme}
            onChange={(theme) => void store.updatePreferences({ theme })}
            options={[
              { id: 'system', label: texts.sameAsDevice },
              { id: 'light', label: texts.light },
              { id: 'dark', label: texts.dark },
            ]}
          />
          <ChoiceGroup
            legend={texts.textSize}
            name="text"
            inline
            value={preferences.text}
            onChange={(text) => void store.updatePreferences({ text })}
            options={[
              { id: 'standard', label: texts.standard },
              { id: 'large', label: texts.large },
            ]}
          />
          <ChoiceGroup
            legend={texts.movement}
            name="motion"
            inline
            value={preferences.motion}
            onChange={(motion) => void store.updatePreferences({ motion })}
            options={[
              { id: 'system', label: texts.sameAsDevice },
              { id: 'reduced', label: texts.reduced },
            ]}
          />
          <ChoiceGroup
            legend={texts.gamification}
            name="gamification"
            inline
            value={preferences.gamification ? 'show' : 'hide'}
            onChange={(choice) =>
              void store.updatePreferences({ gamification: choice === 'show' })
            }
            options={[
              { id: 'show', label: texts.show },
              { id: 'hide', label: texts.hide },
            ]}
            note={texts.gamificationNote}
          />
        </div>
      </Section>

      <Section title={texts.backup} note={texts.backupNote}>
        <div>
          <Button
            variant="secondary"
            onClick={() => {
              downloadBackup(store);
            }}
          >
            {messages.downloadBackup}
          </Button>
        </div>
        {device.lastBackupOn && (
          <p className={styles.soft}>
            {texts.lastBackup(formatDate(device.lastBackupOn, messages))}
          </p>
        )}
        <ImportBackup />
      </Section>

      <Section title={texts.install}>
        <InstallInstructions option={install} />
      </Section>

      <Section title={texts.about}>
        <p>
          {texts.aboutNote} <a href={repositoryUrl}>{texts.project}</a>
        </p>
      </Section>
    </Page>
  );
}
