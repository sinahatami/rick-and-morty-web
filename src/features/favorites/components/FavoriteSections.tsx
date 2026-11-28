'use client';

import { Film, Map, UsersRound } from 'lucide-react';

import { api } from '~/lib/api/client';
import { type Favorites } from '~/lib/favorites';
import { CharacterCard } from '~/features/characters/components/CharacterCard';
import { EpisodeCard } from '~/features/episodes/components/EpisodeCard';
import { LocationCard } from '~/features/locations/components/LocationCard';

import { FavoriteSection } from './FavoriteSection';

/** One section per kind for the favorites it is given, each with the usual cards. */
export function FavoriteSections({ favorites }: { favorites: Favorites }) {
  return (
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
  );
}
