import AxeBuilder from '@axe-core/playwright';
import { auditTitle, PAGES, saveFavorites } from './support/pages';
import { expect, test } from './support/test';

// Dark mode follows the system preference, so emulating it is enough to audit the dark palette.
for (const colorScheme of ['light', 'dark'] as const) {
  for (const auditedPage of PAGES) {
    const { path, heading, saved, settled = [] } = auditedPage;
    const title = auditTitle(
      auditedPage,
      `has no detectable accessibility violations (${colorScheme})`,
    );

    test(title, async ({ openApp, page }) => {
      await page.emulateMedia({ colorScheme });
      if (saved) await saveFavorites(page);
      await openApp(path);
      await expect(page.locator('html')).toHaveAttribute('data-mode', colorScheme);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      if (saved) {
        // The saved state (and, on the favorites page, the saved items) arrives after hydration.
        await expect(
          page.getByRole('button', { name: /^Favorite /, pressed: true }).first(),
        ).toBeVisible();
      }
      for (const card of settled) {
        await expect(page.getByRole('link', { name: card, exact: true })).toBeVisible();
      }
      // Let the staggered entry animations finish, otherwise colors are measured mid-fade.
      await page.waitForTimeout(1_000);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
