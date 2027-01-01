import { dailyGoals } from '../domain/progress/events.ts';
import { useMessages } from '../app/language.ts';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';

export type Goal = (typeof dailyGoals)[number];

interface GoalFieldProps {
  value: Goal | null;
  onChange: (value: Goal) => void;
}

export function GoalField({ value, onChange }: GoalFieldProps) {
  const { goal, sessions } = useMessages();
  return (
    <ChoiceGroup
      legend={goal.label}
      name="goal"
      value={value}
      onChange={onChange}
      options={dailyGoals.map((count) => ({
        id: count,
        label: sessions(count),
      }))}
      inline
      note={goal.note}
    />
  );
}
