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
});
export type Preferences = z.infer<typeof preferencesSchema>;
