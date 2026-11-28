'use client';

import { Film, Heart, Map, UsersRound } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { EmptyState } from '~/components/feedback/EmptyState';
import { Container } from '~/components/layout/Container';
import { PageHeader } from '~/components/layout/PageHeader';
import { PageSubtitle } from '~/components/layout/PageSubtitle';
import { useFavorites } from '~/hooks/useFavorites';
import { api } from '~/lib/api/client';
import { CharacterCard } from '~/features/characters/components/CharacterCard';
import { EpisodeCard } from '~/features/episodes/components/EpisodeCard';
import { LocationCard } from '~/features/locations/components/LocationCard';

import { FavoriteSection } from './FavoriteSection';

/**
 * Everything the visitor saved, grouped by kind. The list lives in localStorage, so the static HTML
 * cannot know it: until the browser has read it the page shows nothing (not a false "nothing saved
 * yet") but keeps the height of the empty state, so the footer does not jump when it arrives. Each
 * section has its own skeleton while its items load.
 */
export function FavoritesList() {
  const favorites = useFavorites();
  const total = favorites
    ? favorites.character.length + favorites.location.length + favorites.episode.length
    : 0;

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

  return (
    <Container className="space-y-10 py-12">
      <div className="space-y-4">
        <PageHeader
          title="Favorites"
          subtitle={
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
      </div>

      <div
        ref={results}
        role="region"
        aria-label="Saved favorites"
        aria-busy={favorites === null}
        tabIndex={-1}
        className="min-h-[23rem] space-y-16 outline-none"
      >
        {favorites === null ? null : total === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart on a character, location or episode to keep it here."
          />
        ) : (
          <>
            {favorites.character.length > 0 && (
              <FavoriteSection
                kind="character"
                title="Characters"
                icon={UsersRound}
                theme="portal"
                ids={favorites.character}
                fetchByIds={api.characters.byIds}
                renderItem={character => <CharacterCard character={character} />}
              />
            )}
            {favorites.location.length > 0 && (
              <FavoriteSection
                kind="location"
                title="Locations"
                icon={Map}
                theme="rick"
                ids={favorites.location}
                fetchByIds={api.locations.byIds}
                renderItem={location => <LocationCard location={location} />}
              />
            )}
            {favorites.episode.length > 0 && (
              <FavoriteSection
                kind="episode"
                title="Episodes"
                icon={Film}
                theme="morty"
                ids={favorites.episode}
                fetchByIds={api.episodes.byIds}
                renderItem={episode => <EpisodeCard episode={episode} />}
              />
            )}
          </>
        )}
      </div>
    </Container>
  );
}
