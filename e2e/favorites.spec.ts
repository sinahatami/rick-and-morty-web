import { type Page } from '@playwright/test';

import { mockApi } from './support/mock-api';
import { expect, test } from './support/test';

const heart = (page: Page, name: string) => page.getByRole('button', { name: `Favorite ${name}` });
const storedFavorites = (page: Page) =>
  page.evaluate(() => localStorage.getItem('favorites') ?? 'nothing stored');

/** Saves favorites before any script of the page runs, like an earlier visit would have. */
const seedFavorites = (page: Page, favorites: unknown) =>
  page.addInitScript(value => localStorage.setItem('favorites', JSON.stringify(value)), favorites);

test.describe('the heart on cards', () => {
  test('saves a character without opening it, and un-saves it again', async ({ openApp, page }) => {
    await openApp('/');
    const rick = heart(page, 'Rick Sanchez');
    await expect(rick).toHaveAttribute('aria-pressed', 'false');

    await rick.click();

    await expect(rick).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => storedFavorites(page)).toContain('"character":[1]');

    await rick.click();

    await expect(rick).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => storedFavorites(page)).toContain('"character":[]');
  });

  test('is on location and episode cards too', async ({ openApp, page }) => {
    await openApp('/locations/');
    await heart(page, 'Citadel of Ricks').click();
    await expect(heart(page, 'Citadel of Ricks')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/locations\/$/);

    await openApp('/episodes/');
    await heart(page, 'Pilot').click();
    await expect(heart(page, 'Pilot')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/episodes\/$/);
  });

  test('can be used from the keyboard', async ({ openApp, page }) => {
    await openApp('/');
    const rick = heart(page, 'Rick Sanchez');

    await rick.focus();
    await page.keyboard.press('Enter');
    await expect(rick).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('Space');
    await expect(rick).toHaveAttribute('aria-pressed', 'false');
    await expect(rick).toBeFocused();
  });

  test('remembers a favorite after a reload', async ({ openApp, page }) => {
    await openApp('/');
    await heart(page, 'Rick Sanchez').click();

    await page.reload();

    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');
    await expect(heart(page, 'Morty Smith')).toHaveAttribute('aria-pressed', 'false');
  });

  test('keeps a character, a location and an episode with the same id apart', async ({
    openApp,
    page,
  }) => {
    await openApp('/locations/');
    await heart(page, 'Earth (C-137)').click(); // location 1

    await openApp('/');

    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'false'); // character 1
  });
});

test.describe('the heart on detail pages', () => {
  test('toggles a character, a location and an episode', async ({ openApp, page }) => {
    await openApp('/characters/1/');
    await heart(page, 'Rick Sanchez').click();
    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');

    await openApp('/locations/3/');
    await heart(page, 'Citadel of Ricks').click();
    await expect(heart(page, 'Citadel of Ricks')).toHaveAttribute('aria-pressed', 'true');

    await openApp('/episodes/1/');
    await heart(page, 'Pilot').click();
    await expect(heart(page, 'Pilot')).toHaveAttribute('aria-pressed', 'true');

    await expect
      .poll(() => storedFavorites(page))
      .toBe('{"character":[1],"location":[3],"episode":[1]}');
  });

  test('shows the state saved earlier, also on the cards of the related items', async ({
    openApp,
    page,
  }) => {
    await seedFavorites(page, { character: [1], location: [], episode: [1] });

    await openApp('/characters/1/');

    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');
    // Episode 1 appears as a card in the "Episode Appearances" section of Rick's page.
    await expect(heart(page, 'Pilot')).toHaveAttribute('aria-pressed', 'true');
  });
});

test('the heart does not squeeze the season badge in the compact episode grid', async ({
  openApp,
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openApp('/characters/1/');

  const season = page.getByText('Season 01').first();
  await expect(season).toBeVisible();

  // One line of 10px text is about 15px tall; a label that wraps is twice that.
  expect((await season.boundingBox())?.height).toBeLessThan(20);
  const card = page.getByRole('article').filter({ has: page.getByRole('link', { name: 'Pilot' }) });
  const cardBox = await card.boundingBox();
  const heartBox = await heart(page, 'Pilot').boundingBox();
  expect((heartBox?.x ?? 0) + (heartBox?.width ?? 0)).toBeLessThanOrEqual(
    (cardBox?.x ?? 0) + (cardBox?.width ?? 0),
  );
});

test.describe('the favorites page', () => {
  test('lists what was saved, by kind, with the usual cards', async ({ openApp, page }) => {
    await openApp('/');
    await heart(page, 'Rick Sanchez').click();
    await heart(page, 'Morty Smith').click();
    await page.getByTestId('nav-locations').click();
    await heart(page, 'Citadel of Ricks').click();
    await page.getByTestId('nav-episodes').click();
    await heart(page, 'Pilot').click();

    await page.getByTestId('nav-favorites').click();

    await expect(page).toHaveURL(/\/favorites\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Favorites' })).toBeVisible();
    for (const section of ['Characters', 'Locations', 'Episodes']) {
      await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
    }
    for (const name of ['Rick Sanchez', 'Morty Smith', 'Citadel of Ricks', 'Pilot']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
      await expect(heart(page, name)).toHaveAttribute('aria-pressed', 'true');
    }
    // The cards are the same ones as everywhere: one link each, to the detail page.
    await expect(page.getByRole('link', { name: 'Pilot', exact: true })).toHaveAttribute(
      'href',
      /\/episodes\/1\/$/,
    );
    await expect(page.getByTestId('nav-favorites')).toHaveAttribute('aria-current', 'page');
  });

  test('is the same after a reload and when opened directly', async ({ openApp, page }) => {
    await seedFavorites(page, { character: [2], location: [], episode: [] });

    await openApp('/favorites/');
    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toBeVisible();

    await page.reload();

    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Locations' })).toHaveCount(0);
  });

  test('says so when nothing is saved', async ({ openApp, page }) => {
    await openApp('/favorites/');

    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toHaveCount(0);
  });

  test('removes a card when its heart is turned off, and ends in the empty state', async ({
    openApp,
    page,
  }) => {
    await seedFavorites(page, { character: [1], location: [], episode: [1] });
    await openApp('/favorites/');
    await expect(page.getByRole('link', { name: 'Pilot', exact: true })).toBeVisible();

    await heart(page, 'Pilot').click();

    await expect(page.getByRole('link', { name: 'Pilot', exact: true })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Episodes' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Rick Sanchez', exact: true })).toBeVisible();

    await heart(page, 'Rick Sanchez').click();

    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
  });

  test('keeps the keyboard on the list when the focused card disappears', async ({
    openApp,
    page,
  }) => {
    await seedFavorites(page, { character: [1, 2], location: [], episode: [] });
    await openApp('/favorites/');
    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toBeVisible();

    await heart(page, 'Morty Smith').focus();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Saved favorites' })).toBeFocused();
  });

  test('is not in the sitemap and asks search engines to skip it', async ({ openApp, page }) => {
    await openApp('/favorites/');

    await expect(page).toHaveTitle('Favorites | Rick and Morty');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    const sitemap = await page.request.get('/sitemap.xml');
    expect(await sitemap.text()).not.toContain('/favorites/');
  });

  test('does not claim "nothing saved" in the static HTML (the list is only known in the browser)', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/favorites/');

    await expect(page.getByRole('heading', { level: 1, name: 'Favorites' })).toBeVisible();
    await expect(page.getByText('No favorites yet')).toHaveCount(0);

    await context.close();
  });

  for (const path of ['/favorites/', '/']) {
    test(`${path} loads with saved favorites without console errors, page errors or failed requests`, async ({
      page,
    }) => {
      const problems: string[] = [];
      page.on('console', message => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`);
      });
      page.on('pageerror', error => problems.push(`exception: ${error.message}`));
      page.on('requestfailed', request =>
        problems.push(`request failed: ${request.url()} (${request.failure()?.errorText})`),
      );
      page.on('response', response => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
      });
      await seedFavorites(page, { character: [1, 2], location: [3], episode: [1] });

      await page.goto(path);
      // On the list the server-rendered hearts must hydrate to their saved state without a mismatch;
      // on the favorites page the saved cards are fetched.
      await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.waitForLoadState('networkidle');

      expect(problems).toEqual([]);
    });
  }
});

test.describe('another tab', () => {
  test('a heart in one tab shows up on the favorites page and on the hearts of the other', async ({
    context,
    openApp,
    page,
  }) => {
    await openApp('/favorites/');
    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();

    // The API mock belongs to a page, so the second tab needs its own.
    const other = await context.newPage();
    await mockApi(other);
    await other.goto('/');
    await other.locator('html[data-theme]').waitFor({ state: 'attached' });
    await heart(other, 'Rick Sanchez').click();

    await expect(page.getByRole('link', { name: 'Rick Sanchez', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toHaveCount(0);

    await heart(page, 'Rick Sanchez').click();

    await expect(heart(other, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
  });
});

test.describe('storage that cannot be trusted', () => {
  test('corrupt data counts as "no favorites" and is replaced by the next one', async ({
    openApp,
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('favorites', '{"character":"nope"'));

    await openApp('/');
    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'false');

    await heart(page, 'Rick Sanchez').click();

    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => storedFavorites(page))
      .toBe('{"character":[1],"location":[],"episode":[]}');
  });

  test('stray ids and wrong shapes in storage are ignored', async ({ openApp, page }) => {
    await seedFavorites(page, { character: [2, 'x', -1, 2.5, null, 1], location: 'Citadel' });

    await openApp('/favorites/');

    await expect(page.getByRole('link', { name: 'Rick Sanchez', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Locations' })).toHaveCount(0);
  });

  test('blocked storage still lets a visitor favorite things during the visit', async ({
    openApp,
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    });

    await openApp('/');
    await heart(page, 'Rick Sanchez').click();
    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('nav-favorites').click();

    await expect(page.getByRole('link', { name: 'Rick Sanchez', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('sharing favorites', () => {
  const SAVED = { character: [1, 2], location: [3], episode: [1] };
  const SHARE_PATH = '/favorites/?character=1,2&location=3&episode=1';
  const originOf = (page: Page) => new URL(page.url()).origin;

  test('copies a link that carries the favorites', async ({ openApp, page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await seedFavorites(page, SAVED);
    await openApp('/favorites/');

    await page.getByRole('button', { name: 'Copy link to share' }).click();

    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toBe(`${originOf(page)}${SHARE_PATH}`);
  });

  test('shows the link to copy by hand when the browser does not allow copying', async ({
    openApp,
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) },
      });
    });
    await seedFavorites(page, SAVED);
    await openApp('/favorites/');

    await page.getByRole('button', { name: 'Copy link to share' }).click();

    const field = page.getByLabel(/copy this link instead/i);
    await expect(field).toHaveValue(`${originOf(page)}${SHARE_PATH}`);
    await expect(field).toBeFocused();
  });

  test('offers nothing to share while nothing is saved', async ({ openApp, page }) => {
    await openApp('/favorites/');

    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy link to share' })).toHaveCount(0);
  });

  test('opens a shared list without touching one’s own', async ({ openApp, page }) => {
    await openApp(SHARE_PATH);

    await expect(
      page.getByRole('heading', { level: 2, name: 'A list shared with you' }),
    ).toBeVisible();
    await expect(page.getByText(/^4 favorites, not in your browser yet/)).toBeVisible();
    await expect(page.getByRole('region', { name: 'Shared favorites' })).toBeVisible();
    for (const name of ['Rick Sanchez', 'Morty Smith', 'Citadel of Ricks', 'Pilot']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
      await expect(heart(page, name)).toHaveAttribute('aria-pressed', 'false');
    }
    await expect(page.getByRole('button', { name: 'Copy link to share' })).toHaveCount(0);
    expect(await storedFavorites(page)).toBe('nothing stored');
  });

  test('saves the whole list next to one’s own and shows the result', async ({ openApp, page }) => {
    await seedFavorites(page, { character: [4], location: [], episode: [] });
    await openApp(SHARE_PATH);
    await expect(page.getByRole('link', { name: 'Pilot', exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Save all to my favorites' }).click();

    await expect(page).toHaveURL(/\/favorites\/$/);
    await expect(page.getByRole('heading', { name: 'A list shared with you' })).toHaveCount(0);
    for (const name of ['Rick Sanchez', 'Morty Smith', 'Beth Smith', 'Citadel of Ricks', 'Pilot']) {
      await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect
      .poll(() => storedFavorites(page))
      .toBe('{"character":[1,2,4],"location":[3],"episode":[1]}');
    await expect(page.getByText('Saved 4 favorites to your favorites.')).toBeVisible();
    // The button that was pressed is gone: the keyboard stays on the page's list.
    await expect(page.getByRole('region', { name: 'Saved favorites' })).toBeFocused();
  });

  test('goes back to one’s own list without saving anything', async ({ openApp, page }) => {
    await openApp(SHARE_PATH);

    await page.getByRole('link', { name: 'Back to my favorites' }).click();

    await expect(page).toHaveURL(/\/favorites\/$/);
    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
    expect(await storedFavorites(page)).toBe('nothing stored');
  });

  test('lets a visitor keep a single item of a shared list', async ({ openApp, page }) => {
    await openApp(SHARE_PATH);
    await expect(page.getByRole('link', { name: 'Rick Sanchez', exact: true })).toBeVisible();

    await heart(page, 'Rick Sanchez').click();

    await expect(heart(page, 'Rick Sanchez')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => storedFavorites(page)).toContain('"character":[1]');
    // It is still the shared list that is on screen.
    await expect(page.getByRole('heading', { name: 'A list shared with you' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Morty Smith', exact: true })).toBeVisible();
  });

  test('ignores a link that is not a list of ids, and tidies one that is', async ({
    openApp,
    page,
  }) => {
    await openApp('/favorites/?character=abc,-1,0&location=%20');

    await expect(page.getByRole('heading', { name: 'No favorites yet' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'A list shared with you' })).toHaveCount(0);

    await openApp('/favorites/?character=2,1,2,x,1');

    await expect(page.getByText(/^2 favorites, not in your browser yet/)).toBeVisible();
  });
});
