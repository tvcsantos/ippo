import type { OrderItems } from '../../domain/content/schema.ts';
import { RichText } from '../RichText.tsx';
import { SortableList } from '../SortableList.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function OrderItemsInput({
  exercise,
  answer,
  ...props
}: ExerciseInputProps<OrderItems, string[]>) {
  return (
    <SortableList
      {...props}
      label="Your order"
      order={answer}
      items={exercise.items.map(({ id, text }) => ({
        id,
        name: text,
        content: (
          <span className={styles.item}>
            <RichText text={text} inline />
          </span>
        ),
      }))}
    />
  );
}
