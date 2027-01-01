import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useMessages } from '../app/language.ts';
import styles from './SortableList.module.css';
import { VisuallyHidden } from './VisuallyHidden.tsx';

type Direction = 'up' | 'down';

interface Drag {
  id: string;
  from: number;
  to: number;
  offset: number;
  /** Space the dragged item takes up, including the gap. */
  size: number;
  startY: number;
  /** Vertical middle of each item when the drag started. */
  middles: number[];
}

interface SortableListProps {
  /** Names the list for screen readers. */
  label: string;
  items: {
    id: string;
    /** Tells the buttons of each row apart for screen readers. */
    name: string;
    content: ReactNode;
  }[];
  /** Item IDs from top to bottom. */
  order: string[];
  onChange: (order: string[]) => void;
  disabled: boolean;
  verdict: 'correct' | 'wrong' | undefined;
}

/** The drag after the pointer has moved to this height. */
function dragTo(drag: Drag, clientY: number): Drag {
  const offset = clientY - drag.startY;
  const position = (drag.middles[drag.from] ?? 0) + offset;
  const to = drag.middles.filter(
    (middle, index) =>
      index !== drag.from &&
      // Moving past the middle of a neighbour swaps places with it.
      (index < drag.from ? middle < position : middle <= position),
  ).length;
  return { ...drag, offset, to };
}

/** A list that can be put in order by dragging or with buttons. */
export function SortableList({
  label,
  items,
  order,
  onChange,
  disabled,
  verdict,
}: SortableListProps) {
  const { exercise } = useMessages();
  const list = useRef<HTMLOListElement>(null);
  const focusAfterMove = useRef<{ id: string; direction: Direction }>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState('');

  // Moving an element in the page drops its focus, so put it back.
  useEffect(() => {
    const target = focusAfterMove.current;
    if (!target) return;
    focusAfterMove.current = null;
    list.current
      ?.querySelector<HTMLElement>(
        `[data-item="${target.id}"] [data-move="${target.direction}"]`,
      )
      ?.focus();
  }, [order]);

  const move = (from: number, to: number) => {
    const id = order[from];
    if (id === undefined || from === to || to < 0 || to >= order.length) return;
    onChange(order.toSpliced(from, 1).toSpliced(to, 0, id));
    setAnnouncement(exercise.moved(to + 1, order.length));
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
    if (drag) setDrag(dragTo(drag, event.clientY));
  };

  const endDrag = (event: ReactPointerEvent) => {
    if (!drag) return;
    // The last movement may not have been rendered yet, so work out the
    // place again from where the pointer was released.
    const { from, to } = dragTo(drag, event.clientY);
    move(from, to);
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
      <ol
        ref={list}
        className={styles.list}
        aria-label={label}
        data-dragging={drag !== null}
        data-verdict={verdict}
      >
        {order.map((id, index) => {
          const item = items.find((other) => other.id === id);
          return (
            <li
              key={id}
              className={styles.row}
              data-item={id}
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
              {item?.content}
              <span className={styles.buttons}>
                {(['up', 'down'] as const).map((direction) => {
                  const to = direction === 'up' ? index - 1 : index + 1;
                  return (
                    <button
                      key={direction}
                      type="button"
                      data-move={direction}
                      aria-label={(direction === 'up'
                        ? exercise.moveUp
                        : exercise.moveDown)(item?.name ?? '')}
                      // Stays focusable at the ends of the list.
                      aria-disabled={to < 0 || to >= order.length}
                      disabled={disabled}
                      onClick={() => {
                        focusAfterMove.current = { id, direction };
                        move(index, to);
                      }}
                    >
                      {direction === 'up' ? (
                        <ChevronUp size={18} aria-hidden />
                      ) : (
                        <ChevronDown size={18} aria-hidden />
                      )}
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ol>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}
