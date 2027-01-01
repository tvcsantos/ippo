import { parseRoute } from './useHashRoute.ts';

/**
 * Keeps a copy of the app on the device, so that it works offline.
 *
 * A new version waits until the learner moves between screens outside a
 * session, or closes Ippo. It never interrupts a lesson.
 */
export async function startOfflineSupport() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const { serviceWorker } = navigator;
  try {
    const registration = await serviceWorker.register(
      `${import.meta.env.BASE_URL}sw.js`,
      { scope: import.meta.env.BASE_URL },
    );

    window.addEventListener('hashchange', () => {
      const { waiting } = registration;
      if (!waiting) return;
      if (parseRoute(window.location.hash).name === 'session') return;
      // Only this tab reloads. Another tab may be in the middle of a lesson.
      serviceWorker.addEventListener(
        'controllerchange',
        () => {
          window.location.reload();
        },
        { once: true },
      );
      waiting.postMessage({ type: 'SKIP_WAITING' });
    });

    // An installed app can stay open for days without loading a page.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      registration.update().catch(() => {
        // Offline. The next visit checks again.
      });
    });
  } catch (error) {
    console.warn('Ippo won’t be available offline', error);
  }
}

/** Asks the browser not to clear progress when the device is low on space. */
export async function requestPersistentStorage() {
  // Missing without HTTPS and in the test environment.
  const storage = navigator.storage as StorageManager | undefined;
  if (!storage?.persist || (await storage.persisted())) return;
  await storage.persist();
}

/** The same name as in vite.config.ts. */
const translationCache = 'ippo-translations';

/**
 * Keeps the learner's language for offline use, and no other.
 *
 * English comes with the app. The service worker can't do this alone, because
 * on a first visit it starts after the language has loaded.
 */
export async function keepTranslation(files: string[]) {
  // Browsers leave out the cache without HTTPS.
  if (!import.meta.env.PROD || !('caches' in window)) return;
  const cache = await caches.open(translationCache);
  await Promise.all(
    files.map(async (file) => {
      if (!(await cache.match(file, { ignoreVary: true })))
        await cache.add(file);
    }),
  );
  for (const { url } of await cache.keys()) {
    if (!files.includes(url)) await cache.delete(url, { ignoreVary: true });
  }
}
