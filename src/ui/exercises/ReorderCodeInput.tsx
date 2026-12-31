import type { ReorderCode } from '../../domain/content/schema.ts';
import { splitAroundBlocks } from '../../domain/exercises/reorder.ts';
import { CodeBlock, CodeLines } from '../CodeBlock.tsx';
import { SortableList } from '../SortableList.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function ReorderCodeInput({
  exercise,
  answer,
  ...props
}: ExerciseInputProps<ReorderCode, string[]>) {
  const code = splitAroundBlocks(exercise.snippet.code);
  return (
    <div>
      {code?.before && <CodeBlock code={code.before} name="Start of the" />}
      <SortableList
        {...props}
        label="Code blocks"
        order={answer}
        items={exercise.blocks.map((block) => ({
          id: block.id,
          name: block.code,
          content: (
            <pre className={styles.block}>
              <CodeLines code={block.code} />
            </pre>
          ),
        }))}
      />
      {code?.after && <CodeBlock code={code.after} name="End of the" />}
    </div>
  );
}
