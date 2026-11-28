import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ShareLink } from './ShareLink';

const favorites = { character: [1, 2], location: [3], episode: [] };

function stubClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  });
}

const copy = () =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Copy link to share' }));
  });

beforeEach(() => {
  // The site is served under a base path on GitHub Pages: the link has to keep it.
  window.history.replaceState(null, '', '/rick-and-morty-web/favorites/');
});

afterEach(() => {
  vi.useRealTimers();
  stubClipboard(undefined);
});

describe('ShareLink', () => {
  it('copies a link to the page that carries the favorites', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(<ShareLink favorites={favorites} />);

    await copy();

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/rick-and-morty-web/favorites/?character=1,2&location=3`,
    );
    expect(screen.getByRole('button', { name: 'Link copied' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('in the clipboard');
  });

  it('leaves whatever else the address carries out of the link', async () => {
    window.history.replaceState(null, '', '/rick-and-morty-web/favorites/?utm=x#top');
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    render(<ShareLink favorites={favorites} />);

    await copy();

    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/favorites\/\?character=1,2/));
    expect(writeText).toHaveBeenCalledWith(expect.not.stringContaining('utm'));
  });

  it('goes back to "Copy link to share" after a moment', async () => {
    vi.useFakeTimers();
    stubClipboard(vi.fn().mockResolvedValue(undefined));
    render(<ShareLink favorites={favorites} />);
    await copy();

    act(() => vi.advanceTimersByTime(3_000));

    expect(screen.getByRole('button', { name: 'Copy link to share' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('shows the link to copy by hand when the browser refuses to copy it', async () => {
    stubClipboard(vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')));
    render(<ShareLink favorites={favorites} />);

    await copy();

    const field = screen.getByLabelText(/copy this link instead/i);
    expect(field).toHaveValue(
      `${window.location.origin}/rick-and-morty-web/favorites/?character=1,2&location=3`,
    );
    expect(field).toHaveAttribute('readonly');
    expect(field).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Link copied' })).not.toBeInTheDocument();
  });

  it('does the same where there is no clipboard at all (an insecure page)', async () => {
    stubClipboard(undefined);
    render(<ShareLink favorites={favorites} />);

    await copy();

    expect(screen.getByLabelText(/copy this link instead/i)).toBeInTheDocument();
  });
});
