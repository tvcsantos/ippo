import type { ProgressStore } from '../storage/progressStore.ts';
import { today } from './today.ts';

/** Saves the learner's progress as a file. Nothing leaves the device. */
export function downloadBackup(store: ProgressStore) {
  const file = new Blob([JSON.stringify(store.createBackup())], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ippo-backup-${today()}.json`;
  link.click();
  // Some browsers start the download a moment after the click.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10_000);
  void store.updateDevice({ lastBackupOn: today() });
}
