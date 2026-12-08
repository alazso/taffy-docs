import { expect, test } from '@playwright/test';
import { at, expectNoViolations, expectTheme, themes, useTheme } from './site';

const pages = [
  { name: 'homepage', path: '/', status: 200 },
  { name: 'storage running work page', path: '/docs/modules/storage/running-work', status: 200 },
  { name: 'platform module page', path: '/docs/modules/platform', status: 200 },
  { name: '404 page', path: '/docs/no-such-page', status: 404 },
];

for (const theme of themes) {
  for (const { name, path, status } of pages) {
    test(`${name} has no axe violation in the ${theme} theme`, async ({ page }) => {
      await useTheme(page, theme);
      const response = await page.goto(at(path));
      expect(response?.status()).toBe(status);
      await expectTheme(page, theme);
      await expect(page.locator('h1')).toBeVisible();
      await expectNoViolations(page);
    });
  }
}
