import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { leaveSharedFavorites, useSharedFavorites } from './useSharedFavorites';

const setUrl = (url: string) => window.history.replaceState(null, '', url);

beforeEach(() => {
  setUrl('/favorites/');
});

describe('useSharedFavorites', () => {
  it('is null when the address carries no favorites', () => {
    const { result } = renderHook(() => useSharedFavorites());

    expect(result.current).toBeNull();
  });

  it('reads the favorites of the address', () => {
    setUrl('/favorites/?character=2,1&episode=3');

    const { result } = renderHook(() => useSharedFavorites());

    expect(result.current).toEqual({ character: [1, 2], location: [], episode: [3] });
  });

  it('ignores an address that only carries nonsense', () => {
    setUrl('/favorites/?character=abc&location=-1');

    const { result } = renderHook(() => useSharedFavorites());

    expect(result.current).toBeNull();
  });

  it('follows the back and forward buttons', () => {
    const { result } = renderHook(() => useSharedFavorites());

    act(() => {
      setUrl('/favorites/?location=7');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(result.current).toEqual({ character: [], location: [7], episode: [] });
  });

  it('keeps the same object while the address does not change', () => {
    setUrl('/favorites/?character=1');
    const { result, rerender } = renderHook(() => useSharedFavorites());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});

describe('leaveSharedFavorites', () => {
  it('takes the favorites out of the address and tells the hook, without a history entry', () => {
    setUrl('/favorites/?character=1#top');
    const entries = window.history.length;
    const { result } = renderHook(() => useSharedFavorites());
    expect(result.current).not.toBeNull();

    act(() => leaveSharedFavorites());

    expect(result.current).toBeNull();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      '/favorites/#top',
    );
    expect(window.history.length).toBe(entries);
  });
});
