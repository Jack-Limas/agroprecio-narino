'use client';

import { useSyncExternalStore } from 'react';
import type { PersistentStore } from '@/lib/PersistentStore';

export function usePersistentStore<T>(store: PersistentStore<T>): readonly [T, (value: T) => void] {
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return [value, store.set] as const;
}