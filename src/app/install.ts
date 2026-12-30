import { useSyncExternalStore } from 'react';

/** Chrome and Edge only, so it is missing from TypeScript's types. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

export type InstallOption =
  | { kind: 'installed' }
  /** The browser can show its own install dialog. */
  | { kind: 'prompt'; install: () => void }
  /** iPhones and iPads only install from the Share menu. */
  | { kind: 'share-menu' }
  | { kind: 'browser-menu' };

const isApple =
  /iPhone|iPad/.test(navigator.userAgent) ||
  // iPads say they are Macs, but Macs have no touch screen.
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

function initialOption(): InstallOption {
  // Missing in the test environment.
  const standalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  if (standalone) return { kind: 'installed' };
  return { kind: isApple ? 'share-menu' : 'browser-menu' };
}

let option = initialOption();
const listeners = new Set<() => void>();
function change(next: InstallOption) {
  option = next;
  listeners.forEach((listener) => {
    listener();
  });
}

// The browser may offer this before the app has rendered.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  change({
    kind: 'prompt',
    install: () => {
      void (event as InstallPromptEvent).prompt();
      // Each offer works only once.
      change({ kind: 'browser-menu' });
    },
  });
});
window.addEventListener('appinstalled', () => {
  change({ kind: 'installed' });
});

export function useInstallOption(): InstallOption {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => option,
  );
}
