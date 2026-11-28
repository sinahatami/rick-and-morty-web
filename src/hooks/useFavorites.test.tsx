import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';

import { FAVORITES_KEY, toggleFavorite } from '~/lib/favorites';

import { useFavorite, useFavorites } from './useFavorites';

beforeEach(() => localStorage.clear());

/** What another tab does: it writes to the shared storage, and the browser tells this tab. */
function writeFromAnotherTab(value: string) {
  localStorage.setItem(FAVORITES_KEY, value);
  window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_KEY }));
}

describe('useFavorite', () => {
  it('is not a favorite until it is toggled, then flips back and forth', () => {
    const { result } = renderHook(() => useFavorite('character', 1));
    expect(result.current.isFavorite).toBe(false);

    act(() => result.current.toggle());
    expect(result.current.isFavorite).toBe(true);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '')).toMatchObject({ character: [1] });

    act(() => result.current.toggle());
    expect(result.current.isFavorite).toBe(false);
  });

  it('starts as a favorite when an earlier visit saved it', () => {
    localStorage.setItem(FAVORITES_KEY, '{"location":[5]}');

    const { result } = renderHook(() => useFavorite('location', 5));

    expect(result.current.isFavorite).toBe(true);
  });

  it('tells a character, a location and an episode with the same id apart', () => {
    localStorage.setItem(FAVORITES_KEY, '{"episode":[2]}');

    const { result } = renderHook(() => ({
      character: useFavorite('character', 2).isFavorite,
      location: useFavorite('location', 2).isFavorite,
      episode: useFavorite('episode', 2).isFavorite,
    }));

    expect(result.current).toEqual({ character: false, location: false, episode: true });
  });

  it('keeps every user of the same item in step', () => {
    const first = renderHook(() => useFavorite('character', 3));
    const second = renderHook(() => useFavorite('character', 3));

    act(() => first.result.current.toggle());

    expect(second.result.current.isFavorite).toBe(true);
  });

  it('does not re-render for a change to another item', () => {
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useFavorite('character', 2);
    });
    const before = renders;

    act(() => toggleFavorite('character', 1));

    expect(renders).toBe(before);
  });

  it('follows another tab', () => {
    const { result } = renderHook(() => useFavorite('character', 4));

    act(() => writeFromAnotherTab('{"character":[4]}'));
    expect(result.current.isFavorite).toBe(true);

    act(() => writeFromAnotherTab('{"character":[]}'));
    expect(result.current.isFavorite).toBe(false);
  });

  it('says "no" on the server, whatever is stored', () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[1]}');
    function Probe() {
      return <p>{String(useFavorite('character', 1).isFavorite)}</p>;
    }

    expect(renderToString(<Probe />)).toContain('false');
  });
});

describe('useFavorites', () => {
  it('returns every favorite', () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[2,1],"episode":[7]}');

    const { result } = renderHook(() => useFavorites());

    expect(result.current).toEqual({ character: [1, 2], location: [], episode: [7] });
  });

  it('updates when a favorite changes here or in another tab', () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current?.location).toEqual([]);

    act(() => toggleFavorite('location', 3));
    expect(result.current?.location).toEqual([3]);

    act(() => writeFromAnotherTab('{"location":[3,9]}'));
    expect(result.current?.location).toEqual([3, 9]);
  });

  it('keeps the same object between renders while nothing changes', () => {
    const { result, rerender } = renderHook(() => useFavorites());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });

  it('is unknown (null) on the server, so a page can wait instead of claiming "no favorites"', () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[1]}');
    function Probe() {
      return <p>{useFavorites() === null ? 'unknown' : 'known'}</p>;
    }

    expect(renderToString(<Probe />)).toContain('unknown');
  });
});
