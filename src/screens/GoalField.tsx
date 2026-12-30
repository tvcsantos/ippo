import { dailyGoals } from '../domain/progress/events.ts';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';

export type Goal = (typeof dailyGoals)[number];

interface GoalFieldProps {
  value: Goal | null;
  onChange: (value: Goal) => void;
}

export function GoalField({ value, onChange }: GoalFieldProps) {
  return (
    <ChoiceGroup
      legend="How much do you want to do each day?"
      name="goal"
      value={value}
      onChange={onChange}
      options={dailyGoals.map((count) => ({
        id: count,
        label: count === 1 ? '1 session' : `${count} sessions`,
      }))}
      inline
      note="A session is one lesson or one review, usually under 10 minutes."
    />
  );
}
