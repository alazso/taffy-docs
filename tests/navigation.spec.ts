import { expect, test, type Locator, type Page } from '@playwright/test';
import { at, expectNoViolations, expectTheme, themes, useTheme } from './site';

/** Presses `key` until `target` has the focus. Fails after `limit` presses. */
async function pressUntilFocused(page: Page, key: string, target: Locator, limit: number): Promise<void> {
  for (let presses = 0; presses < limit; presses++) {
    await page.keyboard.press(key);
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`${key} pressed ${limit} times without reaching ${target}`);
}

for (const theme of themes) {
  test(`search opens by keyboard, finds the Scheduler page and opens it with Enter in the ${theme} theme`, async ({ page }) => {
    const scheduler = '/docs/modules/platform/scheduler';
    await useTheme(page, theme);
    await page.goto(at('/'));
    // The shortcut is bound by a client component, which is ready once the page has stopped loading.
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Control+k');

    const input = page.getByRole('combobox', { name: 'Search' });
    await expect(input).toBeFocused();
    await page.keyboard.type('Scheduler');

    // A result is an option whose id ends with the path it opens, without the base path.
    const result = page.locator(`[role="option"][id="fd-search-option-${scheduler}"]`);
    await expect(result).toBeVisible();
    await expect(result).toContainText('Scheduler');
    await expectTheme(page, theme);
    await expectNoViolations(page);

    // The arrow keys move the active option, and Enter opens the active one.
    const options = await page.getByRole('option').count();
    for (let presses = 0; presses < options; presses++) {
      if ((await result.getAttribute('aria-selected')) === 'true') break;
      await page.keyboard.press('ArrowDown');
    }
    await expect(result).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(new RegExp(`${at(scheduler)}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Scheduler');
  });

  test(`mobile menu opens by keyboard and a sidebar link navigates at 375 pixels wide in the ${theme} theme`, async ({ page }) => {
    await useTheme(page, theme);
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(at('/docs'));
    await page.waitForLoadState('networkidle');

    const open = page.getByRole('button', { name: 'Open Sidebar' });
    await expect(open).toBeVisible();
    const link = page.locator('#nd-sidebar-mobile').getByRole('link', { name: 'Quickstart', exact: true });
    await expect(link).toBeHidden();

    await pressUntilFocused(page, 'Tab', open, 20);
    await page.keyboard.press('Enter');
    await expect(link).toBeVisible();
    await expectTheme(page, theme);
    await expectNoViolations(page);

    await pressUntilFocused(page, 'Tab', link, 40);
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(new RegExp(`${at('/docs/quickstart')}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quickstart');
  });
}
