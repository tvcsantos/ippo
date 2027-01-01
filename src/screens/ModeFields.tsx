import { useMessages } from '../app/language.ts';
import { comparisonLanguages, modesFor } from '../domain/content/course.ts';
import {
  familiarLanguages,
  languageName,
} from '../domain/content/languages.ts';
import type { Course, LearningMode } from '../domain/content/schema.ts';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { SelectField } from '../ui/SelectField.tsx';
import { modeDescriptionsFor } from './modes.ts';

export interface ModeChoice {
  mode: LearningMode | null;
  familiar: string;
}

export const initialModeChoice: ModeChoice = { mode: null, familiar: 'kotlin' };

/** The settings to save for a course. */
export function courseSettings(mode: LearningMode, familiar: string) {
  return { mode, ...(mode === 'transition' && { familiarLanguage: familiar }) };
}

interface ModeFieldsProps {
  course: Course;
  value: ModeChoice;
  onChange: (value: ModeChoice) => void;
}

/** Chooses how to learn a course. */
export function ModeFields({ course, value, onChange }: ModeFieldsProps) {
  const { mode, familiar } = value;
  const messages = useMessages();
  const { modes } = messages;
  const descriptions = modeDescriptionsFor(course, messages);
  const compared = comparisonLanguages(course);
  return (
    <>
      <ChoiceGroup
        legend={modes.label(course.name)}
        name="mode"
        value={mode}
        onChange={(next) => {
          onChange({ ...value, mode: next });
        }}
        options={modesFor(course).map((id) => ({
          id,
          label: descriptions[id].name,
          description: descriptions[id].description,
        }))}
      />
      {mode === 'transition' && (
        <SelectField
          label={modes.familiar}
          value={familiar}
          onChange={(next) => {
            onChange({ ...value, familiar: next });
          }}
          options={Object.entries(familiarLanguages).map(([id, label]) => ({
            id,
            label,
          }))}
          note={
            !compared.includes(familiar) &&
            modes.noComparisons(
              languageName(familiar),
              compared.map(languageName).join(', '),
            )
          }
        />
      )}
    </>
  );
}
