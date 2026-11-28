import { expect, test } from './support/test';

test('follows the system color scheme until the visitor chooses', async ({ openApp, page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openApp('/');

  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('the toggle switches the palette and the choice survives a reload', async ({
  openApp,
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openApp('/');
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  const background = () =>
    page.evaluate(
      () => getComputedStyle(document.querySelector('main')!.parentElement!).backgroundColor,
    );

  const lightBackground = await background();
  await toggle.click();

  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await background()).not.toBe(lightBackground);

  // An explicit choice wins over the system preference, also on the next visit.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');

  await page.getByRole('button', { name: 'Dark mode' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('a dark visitor never gets a light first paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  // Record the attribute at the earliest point scripts can observe the document.
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      Object.assign(window, { __modeAtDomReady: document.documentElement.dataset.mode });
    });
  });

  await page.goto('/locations/');

  expect(
    await page.evaluate(() => (window as unknown as { __modeAtDomReady: string }).__modeAtDomReady),
  ).toBe('dark');
});
