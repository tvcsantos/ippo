import { z } from 'zod';
import { daysBetween } from '../localDate.ts';
import { deriveProgress, type Progress } from './derive.ts';
import { progressEventSchema, type ProgressEvent } from './events.ts';
import { preferencesSchema, type Preferences } from './preferences.ts';

const format = 'ippo-progress';
const version = 1;

const backupSchema = z.object({
  format: z.literal(format),
  version: z.literal(version),
  exportedAt: z.iso.datetime(),
  preferences: preferencesSchema,
  events: z.array(progressEventSchema),
});
export type Backup = z.infer<typeof backupSchema>;

export function createBackup(
  events: readonly ProgressEvent[],
  preferences: Preferences,
  exportedAt: string,
): Backup {
  return { format, version, exportedAt, preferences, events: [...events] };
}

export type ParsedBackup =
  | { ok: true; backup: Backup }
  | { ok: false; reason: 'not-a-backup' | 'newer-version' | 'damaged' };

/** Checks a whole file before any of it is used. */
export function parseBackup(text: string): ParsedBackup {
  let source: unknown;
  try {
    source = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-a-backup' };
  }
  const header = z
    .object({ format: z.literal(format), version: z.number() })
    .safeParse(source);
  if (!header.success) {
    return { ok: false, reason: 'not-a-backup' };
  }
  if (header.data.version > version) {
    return { ok: false, reason: 'newer-version' };
  }
  const result = backupSchema.safeParse(source);
  return result.success
    ? { ok: true, backup: result.data }
    : { ok: false, reason: 'damaged' };
}

export interface Merge {
  /** Only the events that this device doesn't have yet. */
  newEvents: ProgressEvent[];
  preferences: Preferences;
  before: Progress;
  after: Progress;
}

/** Combines a backup with this device. Neither side loses any history. */
export function mergeBackup(
  events: readonly ProgressEvent[],
  preferences: Preferences,
  backup: Backup,
): Merge {
  const known = new Set(events.map(({ id }) => id));
  const newEvents = backup.events.filter(({ id }) => {
    if (known.has(id)) return false;
    known.add(id);
    return true;
  });
  // Choosing a language before the first course isn't worth keeping over the
  // settings of someone who restores a backup.
  const isNew = preferences.currentLanguage === '';
  const [older, newer] =
    isNew ||
    Date.parse(preferences.updatedAt) < Date.parse(backup.preferences.updatedAt)
      ? [preferences, backup.preferences]
      : [backup.preferences, preferences];
  return {
    newEvents,
    preferences: {
      ...newer,
      languages: { ...older.languages, ...newer.languages },
    },
    before: deriveProgress(events),
    after: deriveProgress([...events, ...newEvents]),
  };
}

const reminderRules = { sessions: 5, days: 14 };

/** Suggests a backup once there is enough to lose, and not too often. */
export function shouldSuggestBackup(
  progress: Progress,
  today: string,
  lastBackupOn: string | undefined,
  lastAskedOn: string | undefined,
): boolean {
  const unsaved = progress.completions.filter(
    ({ date }) => !lastBackupOn || date > lastBackupOn,
  ).length;
  return (
    unsaved >= reminderRules.sessions &&
    (!lastAskedOn || daysBetween(lastAskedOn, today) >= reminderRules.days)
  );
}
