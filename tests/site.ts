import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const basePath = '/taffy';

type Theme = 'light' | 'dark';
export const themes: Theme[] = ['light', 'dark'];

/** The path of a page of the site. Playwright resolves an absolute path against the origin of baseURL, not its path. */
export function at(path: string): string {
  return path === '/' ? basePath : `${basePath}${path}`;
}

/** Stores the theme next-themes reads on load and emulates the matching color scheme. Call before the first navigation. */
export async function useTheme(page: Page, theme: Theme): Promise<void> {
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme);
}

/** Fails unless the html element carries the class of `theme` and not the class of the other one. */
export async function expectTheme(page: Page, theme: Theme): Promise<void> {
  const other = theme === 'dark' ? 'light' : 'dark';
  const html = page.locator('html');
  await expect(html).toHaveClass(new RegExp(`(^|\\s)${theme}(\\s|$)`));
  await expect(html).not.toHaveClass(new RegExp(`(^|\\s)${other}(\\s|$)`));
}

/** Fails with the rule, the selector and the summary of each WCAG A and AA violation axe finds on the page. */
export async function expectNoViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  const violations = results.violations.flatMap((violation) =>
    violation.nodes.map((node) => `${violation.id}: ${node.target.join(' ')}\n  ${node.failureSummary ?? ''}`),
  );
  expect(violations).toEqual([]);
}
