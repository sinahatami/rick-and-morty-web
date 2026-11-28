import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Card, CardLink } from '~/components/data-display/Card';
import { CharacterCard } from '~/features/characters/components/CharacterCard';
import { EpisodeCard } from '~/features/episodes/components/EpisodeCard';
import { LocationCard } from '~/features/locations/components/LocationCard';
import { type Character, type Episode, type Location } from '~/lib/api/types';
import { FAVORITES_KEY } from '~/lib/favorites';

import { FavoriteButton } from './FavoriteButton';

beforeEach(() => localStorage.clear());

const storedFavorites = () => JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? 'null') as unknown;

describe('FavoriteButton', () => {
  it('is a toggle button named after the item it is for', () => {
    render(<FavoriteButton kind="character" id={1} name="Rick Sanchez" />);

    const button = screen.getByRole('button', { name: 'Favorite Rick Sanchez' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('keeps its name while the state changes (the state is aria-pressed)', async () => {
    const user = userEvent.setup();
    render(<FavoriteButton kind="episode" id={1} name="Pilot" />);
    const button = screen.getByRole('button', { name: 'Favorite Pilot' });

    await user.click(button);

    expect(button).toHaveAccessibleName('Favorite Pilot');
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('saves the item on the first press and forgets it on the second', async () => {
    const user = userEvent.setup();
    render(<FavoriteButton kind="location" id={3} name="Citadel of Ricks" />);
    const button = screen.getByRole('button', { name: 'Favorite Citadel of Ricks' });

    await user.click(button);
    expect(storedFavorites()).toMatchObject({ location: [3] });

    await user.click(button);
    expect(storedFavorites()).toMatchObject({ location: [] });
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('works from the keyboard', async () => {
    const user = userEvent.setup();
    render(<FavoriteButton kind="character" id={2} name="Morty Smith" />);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Favorite Morty Smith' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');

    await user.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('starts pressed for an item saved on an earlier visit', () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[1],"location":[],"episode":[]}');

    render(<FavoriteButton kind="character" id={1} name="Rick Sanchez" />);

    expect(screen.getByRole('button', { name: 'Favorite Rick Sanchez' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('does not mix up two items of different kinds that share an id', async () => {
    const user = userEvent.setup();
    render(
      <>
        <FavoriteButton kind="character" id={1} name="Rick Sanchez" />
        <FavoriteButton kind="location" id={1} name="Earth (C-137)" />
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Favorite Earth (C-137)' }));

    expect(screen.getByRole('button', { name: 'Favorite Rick Sanchez' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Favorite Earth (C-137)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('sits above the stretched link of a card (relative z-20)', () => {
    render(<FavoriteButton kind="character" id={1} name="Rick Sanchez" />);

    expect(screen.getByRole('button')).toHaveClass('relative', 'z-20');
  });

  describe('on the server', () => {
    it('renders as "not a favorite", whatever is stored', () => {
      localStorage.setItem(FAVORITES_KEY, '{"character":[1],"location":[],"episode":[]}');

      const html = renderToString(<FavoriteButton kind="character" id={1} name="Rick Sanchez" />);

      expect(html).toContain('aria-pressed="false"');
    });

    it('hydrates that markup without a mismatch and then shows the saved state', async () => {
      localStorage.setItem(FAVORITES_KEY, '{"character":[1],"location":[],"episode":[]}');
      const element = <FavoriteButton kind="character" id={1} name="Rick Sanchez" />;
      const container = document.createElement('div');
      container.innerHTML = renderToString(element);
      document.body.append(container);
      const onRecoverableError = vi.fn();
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

      let root: ReturnType<typeof hydrateRoot> | undefined;
      await act(async () => {
        root = hydrateRoot(container, element, { onRecoverableError });
      });

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Favorite Rick Sanchez' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      act(() => root?.unmount());
      container.remove();
    });
  });
});

describe('FavoriteButton inside a card', () => {
  it('is a sibling of the card link, never inside an anchor', () => {
    render(
      <Card>
        <h2>
          <CardLink href="/characters/1/">Rick Sanchez</CardLink>
        </h2>
        <FavoriteButton kind="character" id={1} name="Rick Sanchez" />
      </Card>,
    );

    const link = screen.getByRole('link', { name: 'Rick Sanchez' });
    const button = screen.getByRole('button', { name: 'Favorite Rick Sanchez' });
    expect(link.contains(button)).toBe(false);
  });

  const character: Character = {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com/api/location/1' },
    location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com/api/location/3' },
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    episode: [],
    url: 'https://rickandmortyapi.com/api/character/1',
    created: '2017-11-04T18:48:46.250Z',
  };
  const location: Location = {
    id: 3,
    name: 'Citadel of Ricks',
    type: 'Space station',
    dimension: 'unknown',
    residents: [],
    url: 'https://rickandmortyapi.com/api/location/3',
    created: '2017-11-10T13:08:13.191Z',
  };
  const episode: Episode = {
    id: 1,
    name: 'Pilot',
    air_date: 'December 2, 2013',
    episode: 'S01E01',
    characters: [],
    url: 'https://rickandmortyapi.com/api/episode/1',
    created: '2017-11-10T12:56:33.798Z',
  };

  it.each([
    ['character', 'Rick Sanchez', <CharacterCard key="c" character={character} />],
    ['location', 'Citadel of Ricks', <LocationCard key="l" location={location} />],
    ['episode', 'Pilot', <EpisodeCard key="e" episode={episode} />],
  ])('the %s card has a heart for %s outside of its links', (_kind, name, card) => {
    render(card);

    const heart = screen.getByRole('button', { name: `Favorite ${name}` });
    expect(heart).toHaveAttribute('aria-pressed', 'false');
    expect(heart).toHaveClass('relative', 'z-20');
    for (const link of screen.getAllByRole('link')) expect(link).not.toContainElement(heart);
  });
});
