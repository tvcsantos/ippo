import styles from './Koishi.module.css';

interface KoishiProps {
  mood?: 'calm' | 'happy';
  /** Hops when it appears, for celebrations. */
  hop?: boolean;
  size?: number;
}

/** Ippo's mascot, a mossy pebble. Decorative, so screen readers skip it. */
export function Koishi({ mood = 'calm', hop = false, size = 96 }: KoishiProps) {
  return (
    <svg
      className={styles.koishi}
      data-hop={hop}
      viewBox="0 0 160 160"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <ellipse
        className={styles.shadow}
        cx="80"
        cy="150"
        rx="44"
        ry="5"
        fill="#7B8694"
        opacity=".28"
      />
      <g className={styles.body}>
        <ellipse
          cx="54"
          cy="142"
          rx="14"
          ry="8"
          fill="#5C6877"
          transform="rotate(0 54 142)"
        />
        <ellipse
          cx="108"
          cy="142"
          rx="14"
          ry="8"
          fill="#5C6877"
          transform="rotate(0 108 142)"
        />
        <path
          d="M17 101C14 76 30 55 58 48c24-6 55-5 72 12 14 14 18 34 14 50-5 20-28 25-62 25-38 0-62-8-65-34Z"
          fill="#93A0AF"
        />
        <path
          d="M22 112c10 14 30 17 60 17 32 0 54-5 62-21-3 21-27 27-62 27-33 0-54-6-60-23Z"
          fill="#7C8998"
        />
        <g fill="#7C8998">
          <circle cx="124" cy="76" r="3" />
          <circle cx="133" cy="88" r="2" />
          <circle cx="116" cy="66" r="2" />
          <circle cx="30" cy="96" r="2.5" />
        </g>
        <path
          d="M27 71C32 58 44 51 58 48c13-3 28-4 41-2 3 5-1 10-7 10-3 6-11 8-16 4-3 8-13 10-18 4-3 8-12 10-17 5-4 5-10 6-14 2Z"
          fill="#5E9460"
        />
        <g fill="#76AD72">
          <circle cx="50" cy="56" r="2.5" />
          <circle cx="70" cy="52" r="2" />
          <circle cx="85" cy="50" r="2.5" />
        </g>
        <path
          d="M60 48c0-7 0-11-1-16"
          fill="none"
          stroke="#467548"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M59 34c-3-8-10-11-18-9 2 9 9 12 18 9ZM59 32c1-9 8-13 17-12 0 9-7 14-17 12Z"
          fill="#76AD72"
        />
        <g transform="translate(4 6)">
          <g fill="#E2A08C" opacity=".75">
            <ellipse cx="53" cy="99" rx="7" ry="4.5" />
            <ellipse cx="109" cy="99" rx="7" ry="4.5" />
          </g>
          {mood === 'happy' ? (
            <>
              <g
                fill="none"
                stroke="#1B2230"
                strokeWidth="4"
                strokeLinecap="round"
              >
                <path d="M58 89c3-6 11-6 14 0M90 89c3-6 11-6 14 0" />
              </g>
              <path d="M72 97h18c0 12-18 12-18 0Z" fill="#1B2230" />
            </>
          ) : (
            <>
              <g fill="#1B2230">
                <ellipse cx="65" cy="87" rx="5" ry="6.5" />
                <ellipse cx="97" cy="87" rx="5" ry="6.5" />
              </g>
              <g fill="#fff">
                <circle cx="67" cy="84.5" r="1.8" />
                <circle cx="99" cy="84.5" r="1.8" />
              </g>
              <path
                d="M74 98c4 5 10 5 14 0"
                fill="none"
                stroke="#1B2230"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      </g>
    </svg>
  );
}
