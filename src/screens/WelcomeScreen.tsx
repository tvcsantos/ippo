import styles from './WelcomeScreen.module.css';

export function WelcomeScreen() {
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>
        Ippo <span lang="ja">一歩</span>
      </h1>
      <p className={styles.tagline}>Small steps. Big skills.</p>
    </main>
  );
}
