'use client';

import { Check, Link2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '~/components/controls/Button';
import { type Favorites, serializeFavorites } from '~/lib/favorites';

type Status = { kind: 'idle' } | { kind: 'copied' } | { kind: 'manual'; link: string };

const COPIED_FOR_MS = 3_000;

/**
 * Copies a link that opens these favorites in someone else's browser. Where the browser does not
 * allow writing to the clipboard (an insecure page, a refused permission), the link is shown in a
 * field to copy by hand instead.
 */
export function ShareLink({ favorites }: { favorites: Favorites }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status.kind === 'copied') {
      const timer = setTimeout(() => setStatus({ kind: 'idle' }), COPIED_FOR_MS);
      return () => clearTimeout(timer);
    }
    if (status.kind === 'manual') {
      field.current?.focus();
      field.current?.select();
    }
  }, [status]);

  const share = async () => {
    // This page is the one the link opens, so its own address (which carries the base path) is the base.
    const link = `${window.location.origin}${window.location.pathname}?${serializeFavorites(favorites)}`;
    try {
      await navigator.clipboard.writeText(link);
      setStatus({ kind: 'copied' });
    } catch {
      setStatus({ kind: 'manual', link });
    }
  };

  const copied = status.kind === 'copied';

  return (
    <div className="space-y-3">
      <Button
        icon={copied ? Check : Link2}
        onClick={() => void share()}
        className="px-5 py-2.5 text-sm"
      >
        {copied ? 'Link copied' : 'Copy link to share'}
      </Button>
      <p role="status" className="sr-only">
        {copied ? 'The link to your favorites is in the clipboard.' : ''}
      </p>

      {status.kind === 'manual' && (
        <div className="space-y-1">
          <label htmlFor="favorites-link" className="block text-sm font-medium text-gray-600">
            Your browser did not let us copy it. Copy this link instead:
          </label>
          <input
            id="favorites-link"
            ref={field}
            readOnly
            value={status.link}
            onFocus={event => event.currentTarget.select()}
            className="w-full max-w-xl rounded-lg border-2 border-gray-200 bg-white px-3 py-2 text-sm text-ink"
          />
        </div>
      )}
    </div>
  );
}
