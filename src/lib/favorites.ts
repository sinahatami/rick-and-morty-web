/**
 * Favorites: the characters, locations and episodes a visitor has hearted. The site is a static
 * export (no server, no accounts), so they live in this browser's localStorage and nowhere else.
 *
 * Stored as `{"character":[1,2],"location":[3],"episode":[]}` (ids in ascending order). Whatever
 * is found in storage is validated, because anyone can edit it; blocked or full storage is not an
 * error either: the favorites then stay in memory until the tab closes.
 */
export type FavoriteKind = 'character' | 'location' | 'episode';

export type Favorites = Readonly<Record<FavoriteKind, readonly number[]>>;

export const FAVORITES_KEY = 'favorites';

export const EMPTY_FAVORITES: Favorites = { character: [], location: [], episode: [] };

const isValidId = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0;

const byAscendingId = (a: number, b: number) => a - b;

/** The valid, unique ids of one stored list, in ascending order. */
function cleanIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isValidId))].sort(byAscendingId);
}

/** Reads a stored value. Anything that is not the expected shape counts as "no favorites". */
export function parseFavorites(raw: string | null): Favorites {
  if (raw === null) return EMPTY_FAVORITES;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_FAVORITES;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return EMPTY_FAVORITES;

  const stored = data as Record<string, unknown>;
  return {
    character: cleanIds(stored.character),
    location: cleanIds(stored.location),
    episode: cleanIds(stored.episode),
  };
}

// `getFavorites` must return the same object while nothing changed (React compares snapshots with
// `Object.is`), so the parsed value is cached together with the raw string it came from.
let cachedRaw: string | null = null;
let cached: Favorites = EMPTY_FAVORITES;

/** Set while the browser refuses to store: the favorites then live here until the tab closes. */
let memory: Favorites | null = null;

const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(FAVORITES_KEY);
  } catch {
    // Storage can be blocked (private mode, cookie settings): behave as if nothing was saved.
    return null;
  }
}

/** Every favorite. The returned object is stable until a favorite changes. */
export function getFavorites(): Favorites {
  if (memory) return memory;

  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseFavorites(raw);
  }
  return cached;
}

function save(next: Favorites) {
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(FAVORITES_KEY, raw);
    memory = null;
    cachedRaw = raw;
    cached = next;
  } catch {
    // Blocked or full storage: the heart still works for this visit.
    memory = next;
  }
  listeners.forEach(listener => listener());
}

/** Adds the item to the favorites, or removes it when it is already one. */
export function toggleFavorite(kind: FavoriteKind, id: number) {
  if (!isValidId(id)) return;

  const current = getFavorites();
  const ids = current[kind];
  const next = ids.includes(id)
    ? ids.filter(other => other !== id)
    : [...ids, id].sort(byAscendingId);

  save({ ...current, [kind]: next });
}

/** How many favorites there are in all. */
export function countFavorites(favorites: Favorites): number {
  return favorites.character.length + favorites.location.length + favorites.episode.length;
}

/** Adds all of these to the favorites; what is already one stays as it is. */
export function addFavorites(more: Favorites) {
  const current = getFavorites();

  save({
    character: cleanIds([...current.character, ...more.character]),
    location: cleanIds([...current.location, ...more.location]),
    episode: cleanIds([...current.episode, ...more.episode]),
  });
}

// A link carries the ids themselves, so it has to stay short, and one written by hand has to stay
// harmless. No real list comes close to this: nobody hearts 200 characters.
export const MAX_SHARED_IDS = 200;

const KINDS: readonly FavoriteKind[] = ['character', 'location', 'episode'];

/** The query string of a link to these favorites, `character=1,2&location=3`; empty kinds are left out. */
export function serializeFavorites(favorites: Favorites): string {
  return KINDS.filter(kind => favorites[kind].length > 0)
    .map(kind => `${kind}=${favorites[kind].slice(0, MAX_SHARED_IDS).join(',')}`)
    .join('&');
}

/**
 * The favorites a link carries, or `null` when it carries none. Anyone can write a link, so only
 * plain positive whole numbers count; each kind is de-duplicated, sorted and capped, and anything
 * else in the query string is ignored.
 */
export function parseSharedFavorites(search: string): Favorites | null {
  const params = new URLSearchParams(search);
  const read = (kind: FavoriteKind) =>
    cleanIds(
      (params.get(kind) ?? '')
        .split(',')
        .filter(part => /^[1-9]\d*$/.test(part))
        .map(Number),
    ).slice(0, MAX_SHARED_IDS);

  const shared: Favorites = {
    character: read('character'),
    location: read('location'),
    episode: read('episode'),
  };
  return countFavorites(shared) > 0 ? shared : null;
}

/**
 * Calls `onChange` whenever the favorites change: in this tab (the `storage` event only reaches
 * the other tabs) and in any other tab of the same browser.
 */
export function subscribeToFavorites(onChange: () => void): () => void {
  listeners.add(onChange);

  const onStorage = (event: StorageEvent) => {
    // `key` is null when another tab cleared the whole storage.
    if (event.key !== FAVORITES_KEY && event.key !== null) return;
    // Another tab managed to write, so storage works: what it stored wins over what we kept in memory.
    memory = null;
    onChange();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}
