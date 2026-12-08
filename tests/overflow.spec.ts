import { expect, test, type Page } from '@playwright/test';
import { at } from './site';

const widths = [320, 375];

/**
 * The visible elements and texts whose right edge is past the width of the body, as "tag right=edge: text". One
 * inside an ancestor that scrolls sideways or cuts its text with an ellipsis is left out, and so is a descendant
 * of an element already listed.
 */
function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const limit = document.body.clientWidth + 0.5;
    const contained = (from: Element | null): boolean => {
      for (let element = from; element; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (style.overflowX === 'auto' || style.overflowX === 'scroll') return true;
        if (style.textOverflow === 'ellipsis' && style.overflowX !== 'visible') return true;
        // An element of one pixel that clips its content holds text for screen readers only.
        const rect = element.getBoundingClientRect();
        if (rect.width <= 1 && rect.height <= 1 && style.overflowX !== 'visible') return true;
      }
      return false;
    };
    const describe = (element: Element, right: number) =>
      `${element.tagName.toLowerCase()} right=${Math.round(right)}: ${(element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 80)}`;

    const found = new Map<Element, number>();
    for (const element of document.body.querySelectorAll('*')) {
      if (!element.checkVisibility({ visibilityProperty: true })) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.right <= limit) continue;
      if (!contained(element.parentElement)) found.set(element, rect.right);
    }
    // The box of a block ends at its own width, also when a word of its text is wider.
    const range = document.createRange();
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      const parent = node.parentElement;
      if (!parent || found.has(parent) || !node.textContent?.trim()) continue;
      if (!parent.checkVisibility({ visibilityProperty: true })) continue;
      range.selectNodeContents(node);
      const right = Math.max(0, ...[...range.getClientRects()].map((rect) => rect.right));
      if (right > limit && !contained(parent)) found.set(parent, right);
    }

    const offenders: string[] = [];
    for (const [element, right] of found) {
      if (element.parentElement && found.has(element.parentElement)) continue;
      offenders.push(describe(element, right));
    }
    return offenders;
  });
}

for (const width of widths) {
  test(`no page of the sitemap has content past the right edge at ${width} pixels wide`, async ({ page, request }) => {
    test.setTimeout(240_000);
    const sitemap = await request.get(at('/sitemap.xml'));
    expect(sitemap.ok()).toBe(true);
    const paths = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
    expect(paths.length).toBeGreaterThan(50);

    await page.setViewportSize({ width, height: 800 });
    const failures: string[] = [];
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator('h1').first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const client = await page.evaluate(() => document.documentElement.clientWidth);
      if (client !== width) failures.push(`${path}: the layout is ${client} pixels wide`);
      for (const offender of new Set(await overflowing(page))) failures.push(`${path}: ${offender}`);
    }
    expect(failures, failures.join('\n')).toEqual([]);
  });
}
