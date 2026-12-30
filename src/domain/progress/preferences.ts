import { z } from 'zod';
import { learningModeSchema } from '../content/schema.ts';

export const preferencesSchema = z.object({
  /** The most recent change wins when two devices are combined. */
  updatedAt: z.iso.datetime(),
  currentLanguage: z.string(),
  /** Settings are independent for each enrolled language. */
  languages: z.record(
    z.string(),
    z.object({
      mode: learningModeSchema,
      familiarLanguage: z.string().optional(),
    }),
  ),
  theme: z.enum(['system', 'light', 'dark']).default('system'),
  motion: z.enum(['system', 'reduced']).default('system'),
  text: z.enum(['standard', 'large']).default('standard'),
  /** Shows XP, levels and streaks. */
  gamification: z.boolean().default(true),
});
export type Preferences = z.infer<typeof preferencesSchema>;

/** What can be changed. The store adds the time. */
export type PreferenceValues = Omit<Preferences, 'updatedAt'>;

export const defaultPreferences: Preferences = preferencesSchema.parse({
  updatedAt: '1970-01-01T00:00:00.000Z',
  currentLanguage: '',
  languages: {},
});
