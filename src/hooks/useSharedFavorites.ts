'use client';

import { useMemo, useSyncExternalStore } from 'react';

import { type Favorites, parseSharedFavorites } from '~/lib/favorites';

// Like the filters of the list pages, the query string is an external store: React subscribes to it
// instead of mirroring it in state.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

const getSearch = () => window.location.search;
// The server render and the hydration pass both see an empty query string, so the static HTML is
// always the visitor's own list.
const getServerSearch = () => '';

/**
 * The favorites someone shared through a link (`/favorites/?character=1,2&location=3`), or `null`
 * when the address carries none, which is also what the server render and the hydration pass see.
 */
export function useSharedFavorites(): Favorites | null {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  return useMemo(() => parseSharedFavorites(search), [search]);
}

/** Leaves the shared list: takes it out of the address, without adding a history entry. */
export function leaveSharedFavorites() {
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
  listeners.forEach(listener => listener());
}
