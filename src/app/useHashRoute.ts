import { useSyncExternalStore } from 'react';

/** Hash-based addresses work on any static host without server rules. */
export type Route = { name: 'home' } | { name: 'session'; id: string };

export function parseRoute(hash: string): Route {
  const id = /^#\/session\/([a-z0-9-]+)$/.exec(hash)?.[1];
  return id ? { name: 'session', id } : { name: 'home' };
}

export function openHome() {
  window.location.hash = '/';
}

export function openSession(id: string) {
  window.location.hash = `/session/${id}`;
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => {
    window.removeEventListener('hashchange', listener);
  };
}

export function useHashRoute(): Route {
  return parseRoute(
    useSyncExternalStore(subscribe, () => window.location.hash),
  );
}
