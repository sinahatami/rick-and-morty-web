'use client';

import { Heart } from 'lucide-react';

import { useFavorite } from '~/hooks/useFavorites';
import { type FavoriteKind } from '~/lib/favorites';
import { cn } from '~/lib/utils';

interface FavoriteButtonProps {
  kind: FavoriteKind;
  id: number;
  /** The name of the item: the button's accessible name says what it is for ("Favorite Pilot"). */
  name: string;
  className?: string;
}

/**
 * A heart that saves a character, location or episode to the visitor's favorites.
 *
 * On a card it is a secondary control next to the card's one stretched link, so it sits above that
 * link (`relative z-20`, like `CardInfoRow`) and is a sibling of it, never inside an anchor. The
 * surface is opaque so the heart reads the same over a photo, a tint or a dark page; the state is
 * told by the filled shape and `aria-pressed`, not by color alone.
 */
export function FavoriteButton({ kind, id, name, className }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorite(kind, id);

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={`Favorite ${name}`}
      onClick={toggle}
      className={cn(
        'relative z-20 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors outline-none hover:bg-gray-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-theme-ink',
        isFavorite && 'text-red-600',
        className,
      )}
    >
      <Heart className={cn('h-5 w-5', isFavorite && 'fill-current')} aria-hidden="true" />
    </button>
  );
}
