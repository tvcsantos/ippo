import { useId, useState } from 'react';
import { useMessages } from '../../app/language.ts';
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
  const messages = useMessages();
  const texts = messages.importBackup;

  const read = async (file: File) => {
    const parsed = parseBackup(await file.text().catch(() => ''));
    setState(
      parsed.ok
        ? { step: 'preview', backup: parsed.backup }
        : {
            step: 'choose',
            message: texts.problems[parsed.reason],
            failed: true,
          },
    );
  };

  if (state.step === 'preview') {
    const { before, after, newEvents } = store.previewImport(state.backup);
    const added = after.completions.length - before.completions.length;
    return (
      <Card>
        <h3>{texts.question}</h3>
        <p>
          {newEvents.length === 0
            ? texts.nothingNew
            : texts.changes(
                added,
                after.completions.length,
                after.xp.total,
              )}{' '}
          {texts.nothingLost}
        </p>
        <div className={styles.actions}>
          <Button
            onClick={() => {
              setState({ step: 'choose', message: texts.added });
              void store.importBackup(state.backup);
            }}
          >
            {texts.add}
          </Button>
          <Button
            variant="quiet"
            onClick={() => {
              setState({ step: 'choose' });
            }}
          >
            {messages.cancel}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className={styles.choose}>
      <label htmlFor={id}>{texts.choose}</label>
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
