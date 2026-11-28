import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  countFavorites,
  EMPTY_FAVORITES,
  FAVORITES_KEY,
  MAX_SHARED_IDS,
  parseFavorites,
  parseSharedFavorites,
  serializeFavorites,
} from './favorites';

/**
 * The store keeps module state (the parsed value it cached, favorites held in memory while storage
 * is blocked), so every test starts from a freshly imported module.
 */
async function loadStore() {
  vi.resetModules();
  return import('./favorites');
}

const stored = () => localStorage.getItem(FAVORITES_KEY);

/** What another tab does: it writes to the shared storage, and the browser tells this tab. */
function writeFromAnotherTab(value: string | null) {
  if (value === null) localStorage.removeItem(FAVORITES_KEY);
  else localStorage.setItem(FAVORITES_KEY, value);
  window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
}

beforeEach(() => localStorage.clear());

describe('parseFavorites', () => {
  it('reads a stored value', () => {
    expect(parseFavorites('{"character":[2,1],"location":[3],"episode":[]}')).toEqual({
      character: [1, 2],
      location: [3],
      episode: [],
    });
  });

  it('is empty without a stored value', () => {
    expect(parseFavorites(null)).toBe(EMPTY_FAVORITES);
  });

  it.each(['', '{', 'not json', 'undefined', '42', 'null', '"text"', '[1,2]', 'true'])(
    'is empty for corrupt or unexpected data (%j)',
    raw => {
      expect(parseFavorites(raw)).toEqual(EMPTY_FAVORITES);
    },
  );

  it('keeps only valid ids: positive integers, each once, in ascending order', () => {
    const raw = JSON.stringify({
      character: [5, 1, 5, 0, -3, 2.5, '7', null, true, {}, [], 1e21, 3],
    });

    expect(parseFavorites(raw).character).toEqual([1, 3, 5]);
  });

  it('drops only the list that is malformed', () => {
    const raw = JSON.stringify({ character: 'Rick', location: [4], episode: { 0: 1 } });

    expect(parseFavorites(raw)).toEqual({ character: [], location: [4], episode: [] });
  });

  it('ignores unknown keys', () => {
    const raw = JSON.stringify({ character: [1], vehicle: [9], theme: 'dark' });

    expect(parseFavorites(raw)).toEqual({ character: [1], location: [], episode: [] });
  });
});

describe('the favorites store', () => {
  it('starts empty', async () => {
    const { getFavorites } = await loadStore();

    expect(getFavorites()).toEqual(EMPTY_FAVORITES);
  });

  it('adds a favorite, remembers it and removes it on the second toggle', async () => {
    const { getFavorites, toggleFavorite } = await loadStore();

    toggleFavorite('character', 7);
    expect(getFavorites().character).toEqual([7]);
    expect(JSON.parse(stored() ?? '')).toEqual({ character: [7], location: [], episode: [] });

    toggleFavorite('character', 7);
    expect(getFavorites().character).toEqual([]);
    expect(JSON.parse(stored() ?? '')).toEqual(EMPTY_FAVORITES);
  });

  it('keeps characters, locations and episodes apart, even with the same id', async () => {
    const { getFavorites, toggleFavorite } = await loadStore();

    toggleFavorite('character', 1);
    toggleFavorite('location', 1);

    expect(getFavorites()).toEqual({ character: [1], location: [1], episode: [] });

    toggleFavorite('location', 1);

    expect(getFavorites()).toEqual({ character: [1], location: [], episode: [] });
  });

  it('keeps the ids in ascending order', async () => {
    const { getFavorites, toggleFavorite } = await loadStore();

    for (const id of [10, 2, 33, 1]) toggleFavorite('episode', id);

    expect(getFavorites().episode).toEqual([1, 2, 10, 33]);
  });

  it('starts from what an earlier visit stored', async () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[4],"location":[],"episode":[9]}');
    const { getFavorites, toggleFavorite } = await loadStore();

    expect(getFavorites()).toEqual({ character: [4], location: [], episode: [9] });

    toggleFavorite('character', 2);

    expect(getFavorites().character).toEqual([2, 4]);
    expect(getFavorites().episode).toEqual([9]);
  });

  it('ignores ids that cannot be real ones', async () => {
    const { getFavorites, toggleFavorite } = await loadStore();

    for (const id of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      toggleFavorite('character', id);
    }

    expect(getFavorites()).toEqual(EMPTY_FAVORITES);
    expect(stored()).toBeNull();
  });

  it('returns the same object until a favorite changes (React compares snapshots by identity)', async () => {
    const { getFavorites, toggleFavorite } = await loadStore();
    localStorage.setItem(FAVORITES_KEY, '{"character":[1]}');

    const first = getFavorites();
    expect(getFavorites()).toBe(first);

    toggleFavorite('location', 2);
    const second = getFavorites();
    expect(second).not.toBe(first);
    expect(getFavorites()).toBe(second);
  });

  it('keeps the empty value stable when the stored data is corrupt', async () => {
    localStorage.setItem(FAVORITES_KEY, '{oops');
    const { getFavorites } = await loadStore();

    expect(getFavorites()).toBe(getFavorites());
    expect(getFavorites()).toEqual(EMPTY_FAVORITES);
  });

  it('replaces corrupt data with the first favorite saved afterwards', async () => {
    localStorage.setItem(FAVORITES_KEY, '[[[');
    const { getFavorites, toggleFavorite } = await loadStore();

    toggleFavorite('episode', 3);

    expect(getFavorites().episode).toEqual([3]);
    expect(JSON.parse(stored() ?? '')).toEqual({ character: [], location: [], episode: [3] });
  });
});

describe('when storage is blocked', () => {
  it('reads as no favorites instead of throwing', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { getFavorites } = await loadStore();

    expect(getFavorites()).toEqual(EMPTY_FAVORITES);
  });

  it('keeps favorites in memory for the visit and tells subscribers', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const { getFavorites, subscribeToFavorites, toggleFavorite } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);

    toggleFavorite('character', 1);
    toggleFavorite('location', 5);
    toggleFavorite('character', 1);

    expect(getFavorites()).toEqual({ character: [], location: [5], episode: [] });
    expect(getFavorites()).toBe(getFavorites());
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(stored()).toBeNull();
  });

  it('goes back to storage as soon as another tab manages to write', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const { getFavorites, subscribeToFavorites, toggleFavorite } = await loadStore();
    subscribeToFavorites(() => {});
    toggleFavorite('character', 1);

    setItem.mockRestore();
    writeFromAnotherTab('{"character":[8],"location":[],"episode":[]}');

    expect(getFavorites().character).toEqual([8]);
  });
});

describe('subscribeToFavorites', () => {
  it('notifies about changes made in this tab', async () => {
    const { subscribeToFavorites, toggleFavorite } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);

    toggleFavorite('episode', 2);

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('picks up what another tab stored', async () => {
    const { getFavorites, subscribeToFavorites } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);
    expect(getFavorites()).toEqual(EMPTY_FAVORITES);

    writeFromAnotherTab('{"character":[3,1],"location":[],"episode":[]}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(getFavorites().character).toEqual([1, 3]);
  });

  it('follows another tab that removes everything, or clears the storage', async () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[1],"location":[],"episode":[]}');
    const { getFavorites, subscribeToFavorites } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);
    expect(getFavorites().character).toEqual([1]);

    writeFromAnotherTab(null);
    expect(getFavorites()).toEqual(EMPTY_FAVORITES);

    localStorage.setItem(FAVORITES_KEY, '{"character":[2]}');
    localStorage.clear();
    // `clear()` in another tab is reported with a null key.
    window.dispatchEvent(new StorageEvent('storage', { key: null }));

    expect(getFavorites()).toEqual(EMPTY_FAVORITES);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('ignores storage changes of other keys', async () => {
    const { subscribeToFavorites } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);

    window.dispatchEvent(new StorageEvent('storage', { key: 'color-mode' }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('stops notifying after unsubscribing', async () => {
    const { subscribeToFavorites, toggleFavorite } = await loadStore();
    const onChange = vi.fn();
    const unsubscribe = subscribeToFavorites(onChange);

    unsubscribe();
    toggleFavorite('character', 1);
    writeFromAnotherTab('{"character":[2]}');

    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('countFavorites', () => {
  it('adds up every kind', () => {
    expect(countFavorites({ character: [1, 2], location: [3], episode: [] })).toBe(3);
    expect(countFavorites(EMPTY_FAVORITES)).toBe(0);
  });
});

describe('addFavorites', () => {
  it('adds to what is saved, without doubles and in order', async () => {
    const { addFavorites, getFavorites, toggleFavorite } = await loadStore();
    toggleFavorite('character', 5);
    toggleFavorite('character', 1);

    addFavorites({ character: [3, 1], location: [2], episode: [] });

    expect(getFavorites()).toEqual({ character: [1, 3, 5], location: [2], episode: [] });
    expect(stored()).toBe('{"character":[1,3,5],"location":[2],"episode":[]}');
  });

  it('tells the subscribers', async () => {
    const { addFavorites, subscribeToFavorites } = await loadStore();
    const onChange = vi.fn();
    subscribeToFavorites(onChange);

    addFavorites({ character: [1], location: [], episode: [] });

    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('serializeFavorites', () => {
  it('writes the ids of each kind, and leaves empty kinds out', () => {
    expect(serializeFavorites({ character: [1, 2], location: [], episode: [4] })).toBe(
      'character=1,2&episode=4',
    );
  });

  it('is empty when nothing is saved', () => {
    expect(serializeFavorites(EMPTY_FAVORITES)).toBe('');
  });

  it('writes no more than a link may carry', () => {
    const many = Array.from({ length: MAX_SHARED_IDS + 50 }, (_, index) => index + 1);

    const query = serializeFavorites({ character: many, location: [], episode: [] });

    expect(query.split('=')[1]?.split(',')).toHaveLength(MAX_SHARED_IDS);
  });
});

describe('parseSharedFavorites', () => {
  it('reads what serializeFavorites wrote', () => {
    const favorites = { character: [1, 20, 300], location: [2], episode: [3, 4] };

    expect(parseSharedFavorites(`?${serializeFavorites(favorites)}`)).toEqual(favorites);
  });

  it('accepts a query string with or without the question mark', () => {
    expect(parseSharedFavorites('character=1')).toEqual({
      character: [1],
      location: [],
      episode: [],
    });
  });

  it('is null when the link carries no favorites', () => {
    expect(parseSharedFavorites('')).toBeNull();
    expect(parseSharedFavorites('?name=rick&status=Alive')).toBeNull();
    expect(parseSharedFavorites('?character=')).toBeNull();
  });

  it('keeps only plain positive whole numbers', () => {
    const shared = parseSharedFavorites(
      '?character=1,abc,-2,0,3.5,1e2,%20,07,99999999999999999999,4&location=x',
    );

    // "07" and "1e2" are not how an id is written, and a kind with nothing valid stays empty.
    expect(shared).toEqual({ character: [1, 4], location: [], episode: [] });
  });

  it('removes doubles and sorts', () => {
    expect(parseSharedFavorites('?episode=3,1,3,2,1')?.episode).toEqual([1, 2, 3]);
  });

  it('keeps no more than a link may carry', () => {
    const ids = Array.from({ length: MAX_SHARED_IDS + 50 }, (_, index) => index + 1).join(',');

    expect(parseSharedFavorites(`?character=${ids}`)?.character).toHaveLength(MAX_SHARED_IDS);
  });

  it('ignores kinds it does not know', () => {
    expect(parseSharedFavorites('?planet=1')).toBeNull();
    expect(parseSharedFavorites('?planet=1&episode=2')?.episode).toEqual([2]);
  });
});
