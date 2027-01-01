import { useState } from 'react';
import type { MatchPairs } from '../../domain/content/schema.ts';
import { RichText } from '../RichText.tsx';
import { VisuallyHidden } from '../VisuallyHidden.tsx';
import { useMessages } from '../../app/language.ts';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './MatchPairsInput.module.css';

type Side = 'left' | 'right';

export function MatchPairsInput({
  exercise: { pairs, start },
  answer,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<MatchPairs, Record<string, string>>) {
  const [selected, setSelected] = useState<{ side: Side; id: string } | null>(
    null,
  );
  const { exercise: texts } = useMessages();
  const [announcement, setAnnouncement] = useState('');
  const textOf = (side: Side, id: string) =>
    pairs.find((pair) => pair.id === id)?.[side] ?? '';

  /** The other half of an item, if it has one. */
  const partnerOf = (side: Side, id: string) =>
    side === 'left'
      ? answer[id]
      : Object.keys(answer).find((left) => answer[left] === id);

  const without = (leftId: string | undefined, rightId: string | undefined) =>
    Object.fromEntries(
      Object.entries(answer).filter(
        ([left, right]) => left !== leftId && right !== rightId,
      ),
    );

  const choose = (side: Side, id: string) => {
    if (selected && selected.side !== side) {
      const [left, right] =
        side === 'left' ? [id, selected.id] : [selected.id, id];
      onChange({ ...without(left, right), [left]: right });
      setSelected(null);
      setAnnouncement(texts.paired);
      return;
    }
    if (selected?.id === id) {
      setSelected(null);
      return;
    }
    if (partnerOf(side, id) !== undefined) {
      onChange(
        side === 'left' ? without(id, undefined) : without(undefined, id),
      );
      setAnnouncement(texts.pairRemoved);
    }
    setSelected({ side, id });
  };

  const column = (side: Side, ids: string[]) => (
    <ul
      className={styles.column}
      aria-label={side === 'left' ? texts.items : texts.matches}
    >
      {ids.map((id) => {
        const partner = partnerOf(side, id);
        const leftId = side === 'left' ? id : partner;
        const number = pairs.findIndex((pair) => pair.id === leftId) + 1;
        return (
          <li key={id}>
            <button
              type="button"
              className={styles.item}
              disabled={disabled}
              aria-pressed={selected?.side === side && selected.id === id}
              data-paired={partner === undefined ? undefined : ''}
              data-verdict={verdict === 'correct' ? verdict : undefined}
              onClick={() => {
                choose(side, id);
              }}
            >
              {/* Matching numbers show the pairs without relying on colour. */}
              <span className={styles.number} aria-hidden="true">
                {number || ''}
              </span>
              <span className={styles.text}>
                <RichText text={textOf(side, id)} inline />
              </span>
              {partner !== undefined && (
                <VisuallyHidden>
                  {texts.pairedWith}{' '}
                  <RichText
                    text={textOf(side === 'left' ? 'right' : 'left', partner)}
                    inline
                  />
                </VisuallyHidden>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <p className={styles.instructions}>{texts.pairing}</p>
      <div className={styles.columns}>
        {column(
          'left',
          pairs.map((pair) => pair.id),
        )}
        {column('right', start)}
      </div>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}
