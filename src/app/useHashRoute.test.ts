import { expect, it } from 'vitest';
import { parseRoute, routeHash, type Route } from './useHashRoute.ts';

it.each<Route>([
  { name: 'home' },
  { name: 'path' },
  { name: 'settings' },
  { name: 'languages' },
  { name: 'enrol', language: 'rust' },
  { name: 'session', id: 'abc123' },
])('opens its own address: %o', (route) => {
  expect(parseRoute(routeHash(route))).toEqual(route);
});

it.each(['', '#', '#/nowhere', '#/session', '#/path/extra', '#/session/a/b'])(
  'shows home for %j',
  (hash) => {
    expect(parseRoute(hash)).toEqual({ name: 'home' });
  },
);
