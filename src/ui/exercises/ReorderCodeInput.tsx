import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { ReorderCode } from '../../domain/content/schema.ts';
import { splitAroundBlocks } from '../../domain/exercises/reorder.ts';
import { CodeBlock, CodeLines } from '../CodeBlock.tsx';
import { VisuallyHidden } from '../VisuallyHidden.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './ReorderCodeInput.module.css';

type Direction = 'up' | 'down';

interface Drag {
  id: string;
  from: number;
  to: number;
  offset: number;
  /** Space the dragged block takes up, including the gap. */
  size: number;
  startY: number;
  /** Vertical middle of each block when the drag started. */
  middles: number[];
}

export function ReorderCodeInput({
  exercise,
  answer: order,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<ReorderCode, string[]>) {
  const list = useRef<HTMLOListElement>(null);
  const focusAfterMove = useRef<{ id: string; direction: Direction }>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const code = splitAroundBlocks(exercise.snippet.code);

  // Moving an element in the page drops its focus, so put it back.
  useEffect(() => {
    const target = focusAfterMove.current;
    if (!target) return;
    focusAfterMove.current = null;
    list.current
      ?.querySelector<HTMLElement>(
        `[data-block="${target.id}"] [data-move="${target.direction}"]`,
      )
      ?.focus();
  }, [order]);

  const move = (from: number, to: number) => {
    const id = order[from];
    if (id === undefined || from === to || to < 0 || to >= order.length) return;
    onChange(order.toSpliced(from, 1).toSpliced(to, 0, id));
    setAnnouncement(`Moved to position ${to + 1} of ${order.length}`);
  };

  const startDrag = (event: ReactPointerEvent, id: string, from: number) => {
    if (disabled || event.button !== 0 || !list.current) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const boxes = [...list.current.children].map((row) =>
      row.getBoundingClientRect(),
    );
    const gap = (boxes[1]?.top ?? 0) - (boxes[0]?.bottom ?? 0);
    setDrag({
      id,
      from,
      to: from,
      offset: 0,
      size: (boxes[from]?.height ?? 0) + gap,
      startY: event.clientY,
      middles: boxes.map((box) => box.top + box.height / 2),
    });
  };

  const continueDrag = (event: ReactPointerEvent) => {
    if (!drag) return;
    const offset = event.clientY - drag.startY;
    const position = (drag.middles[drag.from] ?? 0) + offset;
    const to = drag.middles.filter(
      (middle, index) =>
        index !== drag.from &&
        // Moving past the middle of a neighbour swaps places with it.
        (index < drag.from ? middle < position : middle <= position),
    ).length;
    setDrag({ ...drag, offset, to });
  };

  const endDrag = () => {
    if (drag) move(drag.from, drag.to);
    setDrag(null);
  };

  const shift = (index: number) => {
    if (!drag) return undefined;
    const { from, to, offset, size } = drag;
    if (index === from) return `translateY(${offset}px)`;
    if (index > from && index <= to) return `translateY(${-size}px)`;
    if (index < from && index >= to) return `translateY(${size}px)`;
    return undefined;
  };

  return (
    <div>
      {code?.before && <CodeBlock code={code.before} name="Start of the" />}
      <ol
        ref={list}
        className={styles.list}
        aria-label="Code blocks"
        data-dragging={drag !== null}
        data-verdict={verdict}
      >
        {order.map((id, index) => {
          const block = exercise.blocks.find((other) => other.id === id);
          return (
            <li
              key={id}
              className={styles.row}
              data-block={id}
              data-dragged={drag?.id === id}
              style={{ transform: shift(index) }}
            >
              <span
                className={styles.handle}
                data-drag-handle
                aria-hidden="true"
                onPointerDown={(event) => {
                  startDrag(event, id, index);
                }}
                onPointerMove={continueDrag}
                onPointerUp={endDrag}
                onPointerCancel={() => {
                  setDrag(null);
                }}
              />
              <pre className={styles.code}>
                <CodeLines code={block?.code ?? ''} />
              </pre>
              <span className={styles.buttons}>
                {(['up', 'down'] as const).map((direction) => {
                  const to = direction === 'up' ? index - 1 : index + 1;
                  return (
                    <button
                      key={direction}
                      type="button"
                      data-move={direction}
                      aria-label={`Move ${direction}`}
                      // Stays focusable at the ends of the list.
                      aria-disabled={to < 0 || to >= order.length}
                      disabled={disabled}
                      onClick={() => {
                        focusAfterMove.current = { id, direction };
                        move(index, to);
                      }}
                    >
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d={
                            direction === 'up'
                              ? 'M3 10l5-5 5 5'
                              : 'M3 6l5 5 5-5'
                          }
                        />
                      </svg>
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ol>
      {code?.after && <CodeBlock code={code.after} name="End of the" />}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}
