'use client';

import { Heart } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { EmptyState } from '~/components/feedback/EmptyState';
import { Container } from '~/components/layout/Container';
import { PageHeader } from '~/components/layout/PageHeader';
import { PageSubtitle } from '~/components/layout/PageSubtitle';
import { useFavorites } from '~/hooks/useFavorites';
import { useSharedFavorites } from '~/hooks/useSharedFavorites';
import { countFavorites } from '~/lib/favorites';

import { FavoriteSections } from './FavoriteSections';
import { ShareLink } from './ShareLink';
import { SharedNotice } from './SharedNotice';

/**
 * Everything the visitor saved, grouped by kind, or, when the address carries a shared list
 * (`?character=1,2`), that list. The visitor's own list lives in localStorage, so the static HTML
 * cannot know it, nor the address: until the browser has read them the page shows nothing (not a
 * false "nothing saved yet") but keeps the height of the empty state, so the footer does not jump
 * when it arrives. Each section has its own skeleton while its items load.
 */
export function FavoritesList() {
  const favorites = useFavorites();
  const shared = useSharedFavorites();
  const total = favorites ? countFavorites(favorites) : 0;

  const results = useRef<HTMLDivElement>(null);
  const previousTotal = useRef(total);
  useEffect(() => {
    // Removing a card removes the button that had the focus: keep the keyboard on the list instead
    // of dropping it on the page (without scrolling, the visitor stays where they are).
    if (total < previousTotal.current && document.activeElement === document.body) {
      results.current?.focus({ preventScroll: true });
    }
    previousTotal.current = total;
  }, [total]);

  const wasShared = useRef(false);
  useEffect(() => {
    // Saving a shared list, or going back to one's own, removes the button that had the focus.
    if (wasShared.current && !shared && document.activeElement === document.body) {
      results.current?.focus({ preventScroll: true });
    }
    wasShared.current = shared !== null;
  }, [shared]);

  return (
    <Container className="space-y-10 py-12">
      <div className="space-y-4">
        <PageHeader
          title="Favorites"
          subtitle={
            !shared &&
            total > 0 && (
              <PageSubtitle
                prefix="Keeping"
                highlight={total.toLocaleString()}
                suffix={total === 1 ? 'favorite close at hand' : 'favorites close at hand'}
              />
            )
          }
        />
        {/* In the static HTML and the biggest text on the page, so that it, not something that only
            appears after hydration, is the largest contentful paint. No fade-in either. */}
        <p className="max-w-2xl text-gray-600">
          Your favorites are saved in this browser only. Nothing is sent to a server, so they stay
          private to this device.
        </p>
        {!shared && favorites && total > 0 && <ShareLink favorites={favorites} />}
      </div>

      {shared && <SharedNotice favorites={shared} />}

      <div
        ref={results}
        role="region"
        aria-label={shared ? 'Shared favorites' : 'Saved favorites'}
        aria-busy={!shared && favorites === null}
        tabIndex={-1}
        className="min-h-[23rem] space-y-16 outline-none"
      >
        {shared ? (
          <FavoriteSections key="shared" favorites={shared} />
        ) : favorites === null ? null : total === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart on a character, location or episode to keep it here."
          />
        ) : (
          <FavoriteSections key="own" favorites={favorites} />
        )}
      </div>
    </Container>
  );
}
