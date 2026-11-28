'use client';

import { useCallback, useSyncExternalStore } from 'react';

import {
  type FavoriteKind,
  type Favorites,
  getFavorites,
  subscribeToFavorites,
  toggleFavorite,
} from '~/lib/favorites';

/**
 * Whether one item is a favorite, and a function that flips it. The server render (and the
 * hydration pass) never knows the visitor's favorites, so it always says "no"; the real answer
 * arrives right after, like the pressed state of `ColorModeToggle`.
 */
export function useFavorite(kind: FavoriteKind, id: number) {
  // The snapshot is a boolean: a heart only re-renders when its own item changes.
  const isFavorite = useSyncExternalStore(
    subscribeToFavorites,
    () => getFavorites()[kind].includes(id),
    () => false,
  );
  const toggle = useCallback(() => toggleFavorite(kind, id), [kind, id]);

  return { isFavorite, toggle };
}

/** Every favorite, or `null` while they are not known yet (on the server and while hydrating). */
export function useFavorites(): Favorites | null {
  return useSyncExternalStore<Favorites | null>(subscribeToFavorites, getFavorites, () => null);
}
