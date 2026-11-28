import { findLowContrastText, waitForAnimations } from './support/contrast';
import { PAGES } from './support/pages';
import { expect, test } from './support/test';

// axe cannot judge color contrast on translucent backgrounds (see `findLowContrastText`), which is
// most of the dark palette, so this audit measures the text itself. Run in both modes: the dark
// palette is a set of variable overrides, and a class that does not flip is only visible there.
for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} mode`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme });
    });

    for (const { name, path, heading } of PAGES) {
      test(`the text on the ${name} page is readable`, async ({ openApp, page }) => {
        await openApp(path);
        await expect(page.locator('html')).toHaveAttribute('data-mode', colorScheme);
        await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
        await waitForAnimations(page);

        expect(await findLowContrastText(page)).toEqual([]);
      });
    }

    test('the text in the filter panel and an open dropdown is readable', async ({
      openApp,
      page,
    }) => {
      await openApp('/');
      await page.getByRole('button', { name: 'Filter', exact: true }).click();
      await page.getByRole('combobox', { name: 'Status' }).click();
      await expect(page.getByRole('option', { name: 'Alive' })).toBeVisible();
      await waitForAnimations(page);

      expect(await findLowContrastText(page)).toEqual([]);
    });

    test('the text in the search dialog is readable', async ({ openApp, page }) => {
      await openApp('/');
      await page.getByRole('button', { name: /Universal Search/ }).click();
      await expect(page.getByRole('option', { name: /Rick Sanchez/ })).toBeVisible();
      await waitForAnimations(page);

      expect(await findLowContrastText(page)).toEqual([]);
    });
  });
}

test('the audit reports text that is hard to read', async ({ openApp, page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openApp('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Characters' })).toBeVisible();
  await waitForAnimations(page);

  // Dark text on the dark surface: the very mistake the audit exists to catch.
  await page.addStyleTag({ content: 'h1 { color: #0f172a !important; }' });

  const problems = await findLowContrastText(page);
  expect(problems.map(problem => problem.text)).toContain('Characters');
});
