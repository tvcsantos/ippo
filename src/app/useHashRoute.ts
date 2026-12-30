import { useSyncExternalStore } from 'react';

export const mainScreens = [
  'home',
  'path',
  'practice',
  'profile',
  'settings',
] as const;
export type MainScreen = (typeof mainScreens)[number];

/** Hash-based addresses work on any static host without server rules. */
export type Route =
  | { name: MainScreen | 'languages' }
  | { name: 'enrol'; language: string }
  | { name: 'session'; id: string };

export function parseRoute(hash: string): Route {
  const [name, id, ...rest] = hash.replace(/^#?\/?/, '').split('/');
  if (rest.length === 0) {
    if (name === 'session' && id) return { name, id };
    if (name === 'languages') {
      return id ? { name: 'enrol', language: id } : { name };
    }
    const screen = mainScreens.find((other) => other === name);
    if (screen && !id) return { name: screen };
  }
  return { name: 'home' };
}

export function routeHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'session':
      return `#/session/${route.id}`;
    case 'enrol':
      return `#/languages/${route.language}`;
    default:
      return `#/${route.name}`;
  }
}

export function openRoute(route: Route) {
  window.location.hash = routeHash(route);
}

export function openHome() {
  openRoute({ name: 'home' });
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
