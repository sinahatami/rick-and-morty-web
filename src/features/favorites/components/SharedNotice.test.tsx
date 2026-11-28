import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FAVORITES_KEY } from '~/lib/favorites';

import { SharedNotice } from './SharedNotice';

const success = vi.fn();
vi.mock('sonner', () => ({ toast: { success: (message: string) => success(message) } }));

const shared = { character: [1, 2], location: [3], episode: [] };

beforeEach(() => {
  localStorage.clear();
  success.mockClear();
  window.history.replaceState(null, '', '/favorites/?character=1,2&location=3');
});

describe('SharedNotice', () => {
  it('says whose list it is and how many favorites it holds', () => {
    render(<SharedNotice favorites={shared} />);

    expect(screen.getByRole('heading', { name: 'A list shared with you' })).toBeInTheDocument();
    expect(screen.getByText(/^3 favorites, not in your browser yet/)).toBeInTheDocument();
  });

  it('uses the singular for a single favorite', () => {
    render(<SharedNotice favorites={{ character: [], location: [], episode: [9] }} />);

    expect(screen.getByText(/^1 favorite, not in your browser yet/)).toBeInTheDocument();
  });

  it('saves everything next to what is already saved, and leaves the shared list', async () => {
    localStorage.setItem(FAVORITES_KEY, '{"character":[5],"location":[],"episode":[]}');
    render(<SharedNotice favorites={shared} />);

    fireEvent.click(screen.getByRole('button', { name: 'Save all to my favorites' }));

    expect(localStorage.getItem(FAVORITES_KEY)).toBe(
      '{"character":[1,2,5],"location":[3],"episode":[]}',
    );
    expect(window.location.search).toBe('');
    await waitFor(() =>
      expect(success).toHaveBeenCalledWith('Saved 3 favorites to your favorites.'),
    );
  });

  it('goes back to one’s own list without saving anything', () => {
    render(<SharedNotice favorites={shared} />);

    fireEvent.click(screen.getByRole('link', { name: 'Back to my favorites' }));

    expect(window.location.pathname).toBe('/favorites/');
    expect(window.location.search).toBe('');
    expect(localStorage.getItem(FAVORITES_KEY)).toBeNull();
  });
});
