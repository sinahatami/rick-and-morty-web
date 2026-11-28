'use client';

import { type LucideIcon } from 'lucide-react';
import { Fragment, type ReactNode, useState } from 'react';

import { EmptyState } from '~/components/feedback/EmptyState';
import { LoadMoreButton } from '~/components/feedback/LoadMoreButton';
import { Grid } from '~/components/layout/Grid';
import { ResultsSkeleton } from '~/components/layout/ResultsSkeleton';
import { SectionHeader } from '~/components/layout/SectionHeader';
import { useBatchedByIds } from '~/hooks/useBatchedByIds';
import { type FavoriteKind } from '~/lib/favorites';
import { type Theme } from '~/lib/theme';

interface FavoriteSectionProps<T> {
  kind: FavoriteKind;
  title: string;
  icon: LucideIcon;
  /** Gives the section header the color of its resource. */
  theme: Theme;
  /** The favorites of this kind, in display order. */
  ids: readonly number[];
  fetchByIds: (ids: number[], signal: AbortSignal) => Promise<T[]>;
  renderItem: (item: T) => ReactNode;
}

/**
 * The ids to fetch. Taking a favorite away must not refetch anything (the batches that are loaded
 * stay, "Load more" keeps its place), so a removal only hides the card. A favorite that has not
 * been fetched yet (saved in another tab meanwhile) starts a new fetch.
 */
function useFetchIds(ids: readonly number[]) {
  const [fetchIds, setFetchIds] = useState(ids);
  // Adjusting state while rendering is how React wants "state derived from a changed prop" done.
  if (ids.some(id => !fetchIds.includes(id))) setFetchIds(ids);
  return fetchIds;
}

/** The saved items of one kind, loaded by id in batches and shown with their usual cards. */
export function FavoriteSection<T extends { id: number }>({
  kind,
  title,
  icon,
  theme,
  ids,
  fetchByIds,
  renderItem,
}: FavoriteSectionProps<T>) {
  const fetchIds = useFetchIds(ids);
  const { items, hasMore, loadMore, isLoadingMore, isLoading, isError, retry } = useBatchedByIds<T>(
    {
      queryKey: ['favorites', kind, fetchIds.join(',')],
      ids: fetchIds,
      fetchByIds,
    },
  );

  // Cards of favorites that were removed meanwhile disappear at once, without waiting for a fetch.
  const saved = new Set(ids);
  const visible = items.filter(item => saved.has(item.id));

  return (
    <section data-theme={theme} className="animate-in space-y-8 duration-500 slide-in-from-bottom">
      <SectionHeader title={title} icon={icon} count={ids.length} />

      {isLoading ? (
        <ResultsSkeleton count={Math.min(ids.length, 8)} />
      ) : isError && visible.length === 0 ? (
        <EmptyState
          isError
          title="Transmission Failed"
          description="Your favorites could not be loaded. Please try again."
          actionLabel="Retry"
          onAction={() => void retry()}
        />
      ) : (
        <div className="space-y-12">
          <Grid>
            {visible.map(item => (
              <Fragment key={item.id}>{renderItem(item)}</Fragment>
            ))}
          </Grid>

          {isError && (
            <p role="alert" className="text-center text-sm font-medium text-red-700">
              Could not load more results. Please try again.
            </p>
          )}

          {hasMore && <LoadMoreButton onClick={() => void loadMore()} isLoading={isLoadingMore} />}
        </div>
      )}
    </section>
  );
}
