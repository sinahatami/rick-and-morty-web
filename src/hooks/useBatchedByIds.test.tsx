import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBatchedByIds } from './useBatchedByIds';

type Item = { id: number };

const ids = Array.from({ length: 30 }, (_, index) => index + 1);
const itemsOf = (wanted: number[]): Item[] => wanted.map(id => ({ id }));

let client: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

describe('useBatchedByIds', () => {
  it('starts with the batch that was rendered by the server and does not refetch it', () => {
    const fetchByIds = vi.fn();

    const { result } = renderHook(
      () =>
        useBatchedByIds<Item>({
          queryKey: ['test', 'start'],
          ids,
          initialItems: itemsOf(ids.slice(0, 12)),
          fetchByIds,
        }),
      { wrapper },
    );

    expect(result.current.items).toHaveLength(12);
    expect(result.current.total).toBe(30);
    expect(result.current.hasMore).toBe(true);
    expect(fetchByIds).not.toHaveBeenCalled();
  });

  it('loads the following ids batch by batch until the list is complete', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

    const { result } = renderHook(
      () =>
        useBatchedByIds<Item>({
          queryKey: ['test', 'batches'],
          ids,
          initialItems: itemsOf(ids.slice(0, 12)),
          fetchByIds,
        }),
      { wrapper },
    );

    await act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(24));
    expect(fetchByIds.mock.calls[0]?.[0]).toEqual(ids.slice(12, 24));
    expect(result.current.hasMore).toBe(true);

    await act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(30));
    expect(fetchByIds.mock.calls[1]?.[0]).toEqual(ids.slice(24, 30));
    expect(result.current.hasMore).toBe(false);
  });

  it('has nothing more to load when everything was rendered up front', () => {
    const { result } = renderHook(
      () =>
        useBatchedByIds<Item>({
          queryKey: ['test', 'complete'],
          ids: [1, 2, 3],
          initialItems: itemsOf([1, 2, 3]),
          fetchByIds: vi.fn(),
        }),
      { wrapper },
    );

    expect(result.current.hasMore).toBe(false);
  });

  it('reports a failed batch and keeps what is already on screen', async () => {
    const fetchByIds = vi.fn().mockRejectedValue(new Error('boom'));

    const { result } = renderHook(
      () =>
        useBatchedByIds<Item>({
          queryKey: ['test', 'error'],
          ids,
          initialItems: itemsOf(ids.slice(0, 12)),
          fetchByIds,
        }),
      { wrapper },
    );

    await act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.items).toHaveLength(12);
  });
  describe('without a first batch (a list that is only known in the browser)', () => {
    it('fetches the first batch itself, and says so while it is on its way', async () => {
      const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

      const { result } = renderHook(
        () => useBatchedByIds<Item>({ queryKey: ['test', 'no-initial'], ids, fetchByIds }),
        { wrapper },
      );

      expect(result.current.isLoading).toBe(true);
      expect(result.current.items).toEqual([]);

      await waitFor(() => expect(result.current.items).toHaveLength(12));
      expect(result.current.isLoading).toBe(false);
      expect(fetchByIds).toHaveBeenCalledTimes(1);
      expect(fetchByIds.mock.calls[0]?.[0]).toEqual(ids.slice(0, 12));
      expect(result.current.hasMore).toBe(true);
    });

    it('starts a new list when the key changes', async () => {
      const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

      const { result, rerender } = renderHook(
        ({ shown }: { shown: number[] }) =>
          useBatchedByIds<Item>({
            queryKey: ['test', 'rekey', shown.join(',')],
            ids: shown,
            fetchByIds,
          }),
        { wrapper, initialProps: { shown: [1, 2] } },
      );
      await waitFor(() => expect(result.current.items).toEqual(itemsOf([1, 2])));

      rerender({ shown: [1, 2, 5] });

      await waitFor(() => expect(result.current.items).toEqual(itemsOf([1, 2, 5])));
      expect(fetchByIds).toHaveBeenCalledTimes(2);
    });

    it('reports a failed first batch and can try again', async () => {
      const fetchByIds = vi
        .fn<(wanted: number[]) => Promise<Item[]>>()
        .mockRejectedValueOnce(new Error('boom'))
        .mockImplementation(async wanted => itemsOf(wanted));

      const { result } = renderHook(
        () => useBatchedByIds<Item>({ queryKey: ['test', 'retry'], ids: [1, 2], fetchByIds }),
        { wrapper },
      );
      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.items).toEqual([]);

      await act(() => result.current.retry());

      await waitFor(() => expect(result.current.items).toEqual(itemsOf([1, 2])));
      expect(result.current.isError).toBe(false);
    });
  });
});
