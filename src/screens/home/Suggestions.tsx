import { downloadBackup } from '../../app/backupFile.ts';
import { useInstallOption } from '../../app/install.ts';
import { useProgress, useProgressStore } from '../../app/progressContext.ts';
import { today } from '../../app/today.ts';
import { shouldSuggestBackup } from '../../domain/progress/backup.ts';
import { Button } from '../../ui/Button.tsx';
import { InstallInstructions } from '../settings/InstallInstructions.tsx';
import styles from './Suggestions.module.css';

/** At most one suggestion at a time, and only once there is progress. */
export function Suggestions() {
  const store = useProgressStore();
  const { progress, device } = useProgress();
  const install = useInstallOption();

  if (
    shouldSuggestBackup(
      progress,
      today(),
      device.lastBackupOn,
      device.backupAskedOn,
    )
  ) {
    return (
      <aside className={styles.suggestion} aria-label="Suggestion">
        <p>
          <strong>Keep your progress safe.</strong> It’s stored only in this
          browser. A backup file lets you restore it or move to another device.
        </p>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            onClick={() => {
              downloadBackup(store);
            }}
          >
            Download backup
          </Button>
          <Button
            variant="quiet"
            onClick={() => void store.updateDevice({ backupAskedOn: today() })}
          >
            Not now
          </Button>
        </div>
      </aside>
    );
  }

  if (
    progress.completions.length > 0 &&
    !device.installHintClosed &&
    // Other browsers may not be able to install it at all.
    (install.kind === 'prompt' || install.kind === 'share-menu')
  ) {
    return (
      <aside className={styles.suggestion} aria-label="Suggestion">
        <InstallInstructions option={install} />
        <Button
          variant="quiet"
          onClick={() => void store.updateDevice({ installHintClosed: true })}
        >
          Not now
        </Button>
      </aside>
    );
  }
  return null;
}
