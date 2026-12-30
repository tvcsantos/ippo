import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ProgressStore } from '../storage/progressStore.ts';

export const ProgressContext = createContext<ProgressStore | undefined>(
  undefined,
);

export function useProgressStore(): ProgressStore {
  const store = useContext(ProgressContext);
  if (!store) throw new Error('ProgressContext is missing');
  return store;
}

export function useProgress() {
  const store = useProgressStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
