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
  { ok: true; backup: Backup } | { ok: false; reason: string };

/** Checks a whole file before any of it is used. */
export function parseBackup(text: string): ParsedBackup {
  let source: unknown;
  try {
    source = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'This file isn’t an Ippo backup.' };
  }
  const header = z
    .object({ format: z.literal(format), version: z.number() })
    .safeParse(source);
  if (!header.success) {
    return { ok: false, reason: 'This file isn’t an Ippo backup.' };
  }
  if (header.data.version > version) {
    return {
      ok: false,
      reason:
        'This backup comes from a newer version of Ippo. Update Ippo on this device, then try again.',
    };
  }
  const result = backupSchema.safeParse(source);
  return result.success
    ? { ok: true, backup: result.data }
    : {
        ok: false,
        reason: 'This backup is damaged, so nothing was imported.',
      };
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
  const [older, newer] =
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
