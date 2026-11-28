import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UsersRound } from 'lucide-react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FavoriteSection } from './FavoriteSection';

type Item = { id: number; name: string };

const itemsOf = (ids: readonly number[]): Item[] => ids.map(id => ({ id, name: `Item ${id}` }));
const range = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

function Section({
  ids,
  fetchByIds,
}: {
  ids: readonly number[];
  fetchByIds: (ids: number[]) => Promise<Item[]>;
}): ReactNode {
  return (
    <QueryClientProvider client={client}>
      <FavoriteSection
        kind="character"
        title="Characters"
        icon={UsersRound}
        theme="portal"
        ids={ids}
        fetchByIds={fetchByIds}
        renderItem={item => <p>{item.name}</p>}
      />
    </QueryClientProvider>
  );
}

describe('FavoriteSection', () => {
  it('loads the saved items by id and shows them under a titled, counted header', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

    render(<Section ids={[2, 5, 9]} fetchByIds={fetchByIds} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByText('3 Total')).toBeInTheDocument();
    expect(await screen.findByText('Item 5')).toBeInTheDocument();
    expect(screen.getAllByText(/^Item /)).toHaveLength(3);
    expect(fetchByIds).toHaveBeenCalledTimes(1);
    expect(fetchByIds.mock.calls[0]?.[0]).toEqual([2, 5, 9]);
  });

  it('shows placeholders until the first batch arrives', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

    render(<Section ids={[1, 2]} fetchByIds={fetchByIds} />);

    expect(screen.getByLabelText('Loading results')).toBeInTheDocument();
    await screen.findByText('Item 1');
    expect(screen.queryByLabelText('Loading results')).not.toBeInTheDocument();
  });

  it('hides a removed favorite at once, without fetching anything again', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));
    const { rerender } = render(<Section ids={[1, 2, 3]} fetchByIds={fetchByIds} />);
    await screen.findByText('Item 2');

    rerender(<Section ids={[1, 3]} fetchByIds={fetchByIds} />);

    expect(screen.queryByText('Item 2')).not.toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
    expect(screen.getByText('2 Total')).toBeInTheDocument();
    expect(fetchByIds).toHaveBeenCalledTimes(1);
  });

  it('shows a favorite that is removed and saved again from what is already loaded', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));
    const { rerender } = render(<Section ids={[1, 2]} fetchByIds={fetchByIds} />);
    await screen.findByText('Item 2');

    rerender(<Section ids={[1]} fetchByIds={fetchByIds} />);
    rerender(<Section ids={[1, 2]} fetchByIds={fetchByIds} />);

    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(fetchByIds).toHaveBeenCalledTimes(1);
  });

  it('fetches a favorite that was saved in the meantime', async () => {
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));
    const { rerender } = render(<Section ids={[1, 4]} fetchByIds={fetchByIds} />);
    await screen.findByText('Item 4');

    rerender(<Section ids={[1, 4, 7]} fetchByIds={fetchByIds} />);

    expect(await screen.findByText('Item 7')).toBeInTheDocument();
    expect(fetchByIds).toHaveBeenCalledTimes(2);
    expect(fetchByIds.mock.calls[1]?.[0]).toEqual([1, 4, 7]);
  });

  it('keeps the batches that are loaded when a favorite is removed', async () => {
    const user = userEvent.setup();
    const ids = range(30);
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));
    const { rerender } = render(<Section ids={ids} fetchByIds={fetchByIds} />);
    await screen.findByText('Item 12');
    expect(screen.queryByText('Item 13')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /load more results/i }));
    await screen.findByText('Item 24');

    rerender(<Section ids={ids.filter(id => id !== 3)} fetchByIds={fetchByIds} />);

    expect(screen.queryByText('Item 3')).not.toBeInTheDocument();
    expect(screen.getByText('Item 24')).toBeInTheDocument();
    expect(screen.getByText('29 Total')).toBeInTheDocument();
    expect(fetchByIds).toHaveBeenCalledTimes(2);
  });

  it('loads long lists in batches', async () => {
    const user = userEvent.setup();
    const fetchByIds = vi.fn(async (wanted: number[]) => itemsOf(wanted));

    render(<Section ids={range(30)} fetchByIds={fetchByIds} />);
    await screen.findByText('Item 12');
    expect(fetchByIds.mock.calls[0]?.[0]).toEqual(range(12));

    await user.click(screen.getByRole('button', { name: /load more results/i }));

    expect(await screen.findByText('Item 24')).toBeInTheDocument();
    expect(fetchByIds.mock.calls[1]?.[0]).toEqual(range(24).slice(12));
  });

  it('says so when nothing could be loaded, and tries again on request', async () => {
    const user = userEvent.setup();
    const fetchByIds = vi
      .fn<(wanted: number[]) => Promise<Item[]>>()
      .mockRejectedValueOnce(new Error('boom'))
      .mockImplementation(async wanted => itemsOf(wanted));

    render(<Section ids={[1, 2]} fetchByIds={fetchByIds} />);

    const status = await screen.findByRole('status');
    expect(within(status).getByRole('heading', { name: 'Transmission Failed' })).toBeVisible();

    await user.click(within(status).getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Item 1')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });

  it('carries the theme of its resource', () => {
    const { container } = render(<Section ids={[1]} fetchByIds={async ids => itemsOf(ids)} />);

    expect(container.querySelector('section')).toHaveAttribute('data-theme', 'portal');
  });
});
