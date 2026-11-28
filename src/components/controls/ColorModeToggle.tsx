'use client';

import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { getColorMode, setColorMode, subscribeToColorMode } from '~/lib/color-mode';
import { cn } from '~/lib/utils';

/**
 * Switches between the light and the dark palette. The icon follows the `dark:` variant (so it is
 * right before hydration), the pressed state follows `data-mode` on <html>.
 */
export function ColorModeToggle({ className }: { className?: string }) {
  // The server (and the first client render) assumes light; the real mode arrives right after.
  const isDark = useSyncExternalStore(
    subscribeToColorMode,
    () => getColorMode() === 'dark',
    () => false,
  );

  return (
    <button
      type="button"
      aria-pressed={isDark}
      aria-label="Dark mode"
      onClick={() => setColorMode(isDark ? 'light' : 'dark')}
      className={cn('rounded-lg p-2 transition-colors hover:bg-gray-100', className)}
    >
      <Moon className="h-5 w-5 text-gray-700 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-5 w-5 text-gray-700 dark:block" aria-hidden="true" />
    </button>
  );
}
