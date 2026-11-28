import { expect, test } from './support/test';

test('the home page lists characters', async ({ openApp, page }) => {
  await openApp('/');

  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});

test('/characters/ shows the character list instead of a 404', async ({ page }) => {
  const response = await page.goto('/characters/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await expect(page.getByTestId('nav-characters')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /^https?:\/\/[^/]+(\/[^/]+)?\/$/,
  );
});

test('the main navigation switches between the three sections', async ({ openApp, page }) => {
  await openApp('/');

  await page.getByTestId('nav-locations').click();
  await expect(page).toHaveURL(/\/locations\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Multiverse Locations' })).toBeVisible();

  await page.getByTestId('nav-episodes').click();
  await expect(page).toHaveURL(/\/episodes\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Episodes' })).toBeVisible();

  await page.getByTestId('nav-characters').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
});

test('the favorites link is part of the main navigation', async ({ openApp, page }) => {
  await openApp('/');
  await expect(page.getByTestId('nav-favorites')).not.toHaveAttribute('aria-current', 'page');

  await page.getByTestId('nav-favorites').click();

  await expect(page).toHaveURL(/\/favorites\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Favorites' })).toBeVisible();
  await expect(page.getByTestId('nav-favorites')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('nav-characters')).not.toHaveAttribute('aria-current', 'page');
});

// Four section links, the search and the color toggle must share the header on a tablet.
for (const width of [768, 820, 900, 1024]) {
  test(`the header fits at ${width}px wide`, async ({ openApp, page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openApp('/');

    const toggle = await page.getByRole('button', { name: 'Dark mode' }).boundingBox();
    const search = await page.getByRole('button', { name: /Universal Search/ }).boundingBox();

    expect((toggle?.x ?? width) + (toggle?.width ?? 0)).toBeLessThanOrEqual(width);
    // A label that wraps onto two lines makes the button taller than a single line.
    expect(search?.height).toBeLessThan(40);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the active section is marked in the navigation', async ({ openApp, page }) => {
  await openApp('/locations/');

  await expect(page.getByTestId('nav-locations')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('nav-characters')).not.toHaveAttribute('aria-current', 'page');
});

test.describe('idle list pages', () => {
  // Regression: the URL sync hook used to push a new route on every render of the locations and
  // episodes lists (the path it built never matched the trailing-slash URL), flooding the router.
  for (const path of ['/', '/locations/', '/episodes/']) {
    test(`${path} does not rewrite the URL while nothing happens`, async ({ page }) => {
      await page.addInitScript(() => {
        const counter = { calls: 0 };
        Object.assign(window, { __historyWrites: counter });
        for (const method of ['pushState', 'replaceState'] as const) {
          const original = history[method].bind(history);
          history[method] = (...args: Parameters<History['pushState']>) => {
            counter.calls += 1;
            return original(...args);
          };
        }
      });

      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      // Negative assertion: give a runaway loop time to show up.
      await page.waitForTimeout(2_000);

      const writes = await page.evaluate(
        () => (window as unknown as { __historyWrites: { calls: number } }).__historyWrites.calls,
      );
      expect(writes).toBeLessThanOrEqual(2);
    });
  }
});

test('an unknown route shows the not-found page', async ({ page }) => {
  const response = await page.goto('/characters/999999/');

  expect(response?.status()).toBe(404);
});
