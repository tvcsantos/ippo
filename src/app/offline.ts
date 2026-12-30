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
