import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  COLOR_MODE_KEY,
  COLOR_MODE_SCRIPT,
  getColorMode,
  resolveColorMode,
  setColorMode,
  subscribeToColorMode,
} from './color-mode';

type Listener = () => void;

/** A controllable `matchMedia` for `(prefers-color-scheme: dark)`. */
function mockSystemPreference(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();

  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return matches;
    },
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  }));

  return {
    set(next: boolean) {
      matches = next;
      listeners.forEach(listener => listener());
    },
  };
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.mode;
});

afterEach(() => vi.unstubAllGlobals());

describe('resolveColorMode', () => {
  it('uses a valid stored choice, whatever the system prefers', () => {
    expect(resolveColorMode('light', true)).toBe('light');
    expect(resolveColorMode('dark', false)).toBe('dark');
  });

  it('falls back to the system preference without a (valid) stored choice', () => {
    expect(resolveColorMode(null, true)).toBe('dark');
    expect(resolveColorMode(null, false)).toBe('light');
    expect(resolveColorMode('sepia', true)).toBe('dark');
  });
});

describe('the inline script', () => {
  const run = () => new Function(COLOR_MODE_SCRIPT)();

  it('applies the stored choice before the system preference', () => {
    mockSystemPreference(true);
    localStorage.setItem(COLOR_MODE_KEY, 'light');

    run();

    expect(document.documentElement.dataset.mode).toBe('light');
  });

  it('follows the system preference when nothing is stored', () => {
    mockSystemPreference(true);

    run();

    expect(document.documentElement.dataset.mode).toBe('dark');
  });

  it('never throws when storage is blocked', () => {
    mockSystemPreference(false);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(run).not.toThrow();
  });
});

describe('setColorMode', () => {
  it('applies the mode to the page and remembers it', () => {
    setColorMode('dark');

    expect(getColorMode()).toBe('dark');
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('dark');
  });

  it('still applies the mode when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    setColorMode('dark');

    expect(getColorMode()).toBe('dark');
  });
});

describe('subscribeToColorMode', () => {
  it('follows the system preference until a choice is stored', () => {
    const system = mockSystemPreference(false);
    const unsubscribe = subscribeToColorMode(() => {});

    system.set(true);
    expect(getColorMode()).toBe('dark');

    setColorMode('light');
    system.set(true);
    expect(getColorMode()).toBe('light');

    unsubscribe();
  });

  it('notifies on changes and stops after unsubscribing', async () => {
    mockSystemPreference(false);
    const onChange = vi.fn();
    const unsubscribe = subscribeToColorMode(onChange);

    setColorMode('dark');
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));

    unsubscribe();
    setColorMode('light');
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
