import { type Metadata } from 'next';

import { FavoritesList } from '~/features/favorites/components/FavoritesList';
import { pageMetadata } from '~/lib/metadata';
import { ROUTES } from '~/lib/routes';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Favorites',
    description:
      'The characters, locations and episodes you saved from the Rick and Morty universe.',
    path: ROUTES.favorites,
  }),
  // The list only exists in the visitor's browser: the page itself has nothing to index (and it is
  // left out of the sitemap).
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return <FavoritesList />;
}
