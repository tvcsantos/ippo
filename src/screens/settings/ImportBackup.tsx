import { useId, useState } from 'react';
import { useProgressStore } from '../../app/progressContext.ts';
import { parseBackup, type Backup } from '../../domain/progress/backup.ts';
import { Button } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import styles from './ImportBackup.module.css';

type State =
  | { step: 'choose'; message?: string; failed?: boolean }
  | { step: 'preview'; backup: Backup };

/** Adds a backup to this device, after showing what it would change. */
export function ImportBackup() {
  const store = useProgressStore();
  const [state, setState] = useState<State>({ step: 'choose' });
  const id = useId();

  const read = async (file: File) => {
    const parsed = parseBackup(await file.text().catch(() => ''));
    setState(
      parsed.ok
        ? { step: 'preview', backup: parsed.backup }
        : { step: 'choose', message: parsed.reason, failed: true },
    );
  };

  if (state.step === 'preview') {
    const { before, after, newEvents } = store.previewImport(state.backup);
    const added = after.completions.length - before.completions.length;
    return (
      <Card>
        <h3>Add this backup?</h3>
        <p>
          {newEvents.length === 0
            ? 'This device already has all the progress in it.'
            : `It adds ${added} completed ${added === 1 ? 'session' : 'sessions'}. You’ll have ${after.completions.length} sessions and ${after.xp.total} XP in total.`}{' '}
          Nothing on this device is lost. The most recently changed settings are
          kept.
        </p>
        <div className={styles.actions}>
          <Button
            onClick={() => {
              setState({ step: 'choose', message: 'Backup added.' });
              void store.importBackup(state.backup);
            }}
          >
            Add backup
          </Button>
          <Button
            variant="quiet"
            onClick={() => {
              setState({ step: 'choose' });
            }}
          >
            Cancel
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className={styles.choose}>
      <label htmlFor={id}>Add progress from a backup file</label>
      <input
        id={id}
        type="file"
        accept="application/json,.json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Lets the same file be chosen again after a problem.
          event.target.value = '';
          if (file) void read(file);
        }}
      />
      <p role="status" data-failed={state.failed}>
        {state.message}
      </p>
    </div>
  );
}
