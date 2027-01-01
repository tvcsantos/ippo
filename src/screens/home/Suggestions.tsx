import { downloadBackup } from '../../app/backupFile.ts';
import { useMessages } from '../../app/language.ts';
import { useInstallOption } from '../../app/install.ts';
import { useProgress, useProgressStore } from '../../app/progressContext.ts';
import { today } from '../../app/today.ts';
import { shouldSuggestBackup } from '../../domain/progress/backup.ts';
import { Button } from '../../ui/Button.tsx';
import { RichText } from '../../ui/RichText.tsx';
import { InstallInstructions } from '../settings/InstallInstructions.tsx';
import styles from './Suggestions.module.css';

/** At most one suggestion at a time, and only once there is progress. */
export function Suggestions() {
  const store = useProgressStore();
  const { progress, device } = useProgress();
  const install = useInstallOption();
  const { home, downloadBackup: download, notNow } = useMessages();

  if (
    shouldSuggestBackup(
      progress,
      today(),
      device.lastBackupOn,
      device.backupAskedOn,
    )
  ) {
    return (
      <aside className={styles.suggestion} aria-label={home.suggestion}>
        <p>
          <RichText text={home.backup} inline />
        </p>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            onClick={() => {
              downloadBackup(store);
            }}
          >
            {download}
          </Button>
          <Button
            variant="quiet"
            onClick={() => void store.updateDevice({ backupAskedOn: today() })}
          >
            {notNow}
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
      <aside className={styles.suggestion} aria-label={home.suggestion}>
        <InstallInstructions option={install} />
        <Button
          variant="quiet"
          onClick={() => void store.updateDevice({ installHintClosed: true })}
        >
          {notNow}
        </Button>
      </aside>
    );
  }
  return null;
}
