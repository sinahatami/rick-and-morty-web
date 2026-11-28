import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COLOR_MODE_KEY } from '~/lib/color-mode';

import { ColorModeToggle } from './ColorModeToggle';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.mode;
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => vi.unstubAllGlobals());

describe('ColorModeToggle', () => {
  it('is a toggle button that starts unpressed in light mode', () => {
    render(<ColorModeToggle />);

    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('reflects a dark page right away', () => {
    document.documentElement.dataset.mode = 'dark';

    render(<ColorModeToggle />);

    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('switches the page mode, remembers it and switches back', async () => {
    const user = userEvent.setup();
    render(<ColorModeToggle />);
    const toggle = screen.getByRole('button', { name: 'Dark mode' });

    await user.click(toggle);

    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('dark');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await user.click(toggle);

    expect(document.documentElement.dataset.mode).toBe('light');
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('light');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
});
