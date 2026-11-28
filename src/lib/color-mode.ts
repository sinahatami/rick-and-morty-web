/**
 * Light / dark mode. The mode lives in `data-mode` on <html> (the CSS in `app/globals.css` keys off
 * it) and the visitor's explicit choice in localStorage. Without a stored choice the system
 * preference decides, and follows it when it changes.
 */
export type ColorMode = 'light' | 'dark';

export const COLOR_MODE_KEY = 'color-mode';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** A stored value wins when it is valid, otherwise the system preference decides. */
export function resolveColorMode(stored: string | null, systemPrefersDark: boolean): ColorMode {
  if (stored === 'light' || stored === 'dark') return stored;
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * Runs inline in <head>, before the first paint, so a dark visitor never sees a white flash.
 * Keep it dependency-free and in sync with `resolveColorMode` (a unit test runs it).
 */
export const COLOR_MODE_SCRIPT = `(function(){try{var m=localStorage.getItem('${COLOR_MODE_KEY}');if(m!=='light'&&m!=='dark'){m=matchMedia('${DARK_QUERY}').matches?'dark':'light'}document.documentElement.dataset.mode=m}catch(e){}})()`;

function readStored(): string | null {
  try {
    return localStorage.getItem(COLOR_MODE_KEY);
  } catch {
    // Storage can be blocked (private mode, cookie settings): the system preference still works.
    return null;
  }
}

function systemPrefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches;
}

function apply(mode: ColorMode) {
  document.documentElement.dataset.mode = mode;
}

/** The mode currently applied to the page. */
export function getColorMode(): ColorMode {
  return document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light';
}

/** Applies and remembers an explicit choice. */
export function setColorMode(mode: ColorMode) {
  apply(mode);
  try {
    localStorage.setItem(COLOR_MODE_KEY, mode);
  } catch {
    // The choice still applies to this visit.
  }
}

/**
 * Calls `onChange` whenever the mode changes. Also keeps the page in step with the system
 * preference (while the visitor has not chosen) and with a choice made in another tab.
 */
export function subscribeToColorMode(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  const onSystemChange = () => {
    if (readStored() === null) apply(resolveColorMode(null, systemPrefersDark()));
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === COLOR_MODE_KEY || event.key === null) {
      apply(resolveColorMode(readStored(), systemPrefersDark()));
    }
  };

  const query = typeof matchMedia === 'function' ? matchMedia(DARK_QUERY) : null;
  query?.addEventListener('change', onSystemChange);
  window.addEventListener('storage', onStorage);

  return () => {
    observer.disconnect();
    query?.removeEventListener('change', onSystemChange);
    window.removeEventListener('storage', onStorage);
  };
}
