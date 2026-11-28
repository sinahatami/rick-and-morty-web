'use client';

import { HeartPlus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '~/components/controls/Button';
import { leaveSharedFavorites } from '~/hooks/useSharedFavorites';
import { addFavorites, countFavorites, type Favorites } from '~/lib/favorites';
import { ROUTES } from '~/lib/routes';

/** Says that the list below is someone else's, and offers to keep it or to go back to one's own. */
export function SharedNotice({ favorites }: { favorites: Favorites }) {
  const total = countFavorites(favorites);
  const what = `${total.toLocaleString()} ${total === 1 ? 'favorite' : 'favorites'}`;

  const saveAll = () => {
    addFavorites(favorites);
    leaveSharedFavorites();
    // Loaded on demand: the toast library is not needed until something is announced.
    void import('sonner').then(({ toast }) => toast.success(`Saved ${what} to your favorites.`));
  };

  return (
    <section
      aria-labelledby="shared-favorites-title"
      className="flex flex-col gap-4 rounded-2xl border-2 border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1">
        <h2 id="shared-favorites-title" className="text-lg font-black text-ink">
          A list shared with you
        </h2>
        <p className="text-gray-600">
          {what}, not in your browser yet. Tap a heart to keep just one, or save them all.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button icon={HeartPlus} onClick={saveAll}>
          Save all to my favorites
        </Button>
        <Link
          href={ROUTES.favorites}
          prefetch={false}
          onClick={event => {
            // The shared list is only in the address: leaving it is changing the address in place.
            event.preventDefault();
            leaveSharedFavorites();
          }}
          className="font-bold text-theme-ink underline underline-offset-4"
        >
          Back to my favorites
        </Link>
      </div>
    </section>
  );
}
