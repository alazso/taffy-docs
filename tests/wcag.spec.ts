import { expect, test, type Page } from '@playwright/test';
import { at, expectTheme, themes, useTheme } from './site';

const modulePage = '/docs/modules/platform';

const layouts = [
  { name: 'homepage at 1280 pixels wide', path: '/', width: 1280 },
  { name: 'homepage at 375 pixels wide', path: '/', width: 375 },
  { name: 'module page at 1440 pixels wide', path: modulePage, width: 1440 },
  { name: 'module page at 375 pixels wide', path: modulePage, width: 375 },
];

async function open(page: Page, path: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(at(path));
  // Client components bind their handlers once the page has stopped loading.
  await page.waitForLoadState('networkidle');
}

/** Whether the focus is in the mobile menu, or on the body, which has it when no element does. */
function focusInMenuOrNowhere(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const active = document.activeElement;
    return !active || active === document.body || active.closest('#nd-sidebar-mobile') !== null;
  });
}

/** The WCAG relative luminance of an opaque colour written as `rgb(r, g, b)`. */
function luminance(color: string): number {
  const [r, g, b] = (color.match(/[\d.]+/g) ?? []).map((channel) => {
    const value = Number(channel) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two opaque colours written as `rgb(r, g, b)`. */
function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

for (const { name, path, width } of layouts) {
  test(`every link and button of the ${name} has an accessible name`, async ({ page }) => {
    await open(page, path, width);
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a[href], button, select, [role="button"]')]
        .filter((element) => element.checkVisibility({ visibilityProperty: true }))
        .filter((element) => {
          const labelledBy = element.getAttribute('aria-labelledby');
          const label =
            element.getAttribute('aria-label') ??
            (labelledBy ? document.getElementById(labelledBy)?.textContent : null) ??
            (element instanceof HTMLSelectElement ? element.labels[0]?.textContent : element.innerText);
          return !label || label.trim() === '';
        })
        .map((element) => element.outerHTML.slice(0, 200)),
    );
    expect(unnamed).toEqual([]);
  });

  // WCAG 2.5.8: a target is 24 by 24 CSS pixels, or a circle of 24 pixels on its centre touches no other
  // target and no such circle of another undersized target. A link inside a line of text is exempt.
  test(`every target of the ${name} is 24 pixels in size or spaced`, async ({ page }) => {
    await open(page, path, width);
    const failures = await page.evaluate(() => {
      const targets = [...document.querySelectorAll<HTMLElement>('a[href], button, select, [role="button"]')]
        .filter((element) => element.checkVisibility({ visibilityProperty: true }))
        .filter((element) => getComputedStyle(element).display !== 'inline')
        .map((element) => ({ element, rect: element.getBoundingClientRect() }))
        // A target of one pixel is hidden from sight until it takes the focus.
        .filter(({ rect }) => rect.width > 1 && rect.height > 1);
      const undersized = targets.filter(({ rect }) => rect.width < 24 || rect.height < 24);
      const centre = (rect: DOMRect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

      return undersized
        .filter((small) => {
          const c = centre(small.rect);
          return targets.some((other) => {
            if (other === small || other.element.contains(small.element) || small.element.contains(other.element)) {
              return false;
            }
            const dx = Math.max(other.rect.left - c.x, 0, c.x - other.rect.right);
            const dy = Math.max(other.rect.top - c.y, 0, c.y - other.rect.bottom);
            if (Math.hypot(dx, dy) < 12) return true;
            if (!undersized.includes(other)) return false;
            const o = centre(other.rect);
            return Math.hypot(o.x - c.x, o.y - c.y) < 24;
          });
        })
        .map(({ element, rect }) => `${Math.round(rect.width)}x${Math.round(rect.height)} ${element.outerHTML.slice(0, 160)}`);
    });
    expect(failures).toEqual([]);
  });
}

test('the icon buttons and icon links carry their names', async ({ page }) => {
  await open(page, modulePage, 1440);
  const sidebar = page.locator('#nd-sidebar');
  await expect(sidebar.getByRole('button', { name: 'Toggle Theme' })).toBeVisible();
  // The page tree also holds a link named Discord, with a text and no aria-label.
  await expect(sidebar.locator('a[aria-label="Discord"]')).toBeVisible();
  await expect(sidebar.locator('a[aria-label="GitHub"]')).toBeVisible();
  await expect(sidebar.getByRole('button', { name: 'Collapse Sidebar' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy the Gradle line' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy the coordinates' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy Markdown' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy Text' }).first()).toBeVisible();

  await open(page, modulePage, 375);
  await expect(page.getByRole('button', { name: 'Open Search' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open Sidebar' })).toBeVisible();

  await open(page, '/', 375);
  await expect(page.getByRole('button', { name: 'Toggle Menu' })).toBeVisible();
});

for (const theme of themes) {
  // WCAG 1.4.3: 4.5:1 for the nav title, which is smaller than large text.
  test(`every stop of the gradient of the nav title has a contrast of 4.5:1 in the ${theme} theme`, async ({ page }) => {
    await useTheme(page, theme);
    for (const width of [1280, 375]) {
      for (const path of ['/', modulePage]) {
        await open(page, path, width);
        await expectTheme(page, theme);
        const title = page.locator('.text-gradient-small').filter({ visible: true }).first();
        const stops = await title.evaluate(
          (element) => getComputedStyle(element).backgroundImage.match(/rgb\([^)]+\)/g) ?? [],
        );
        expect(stops).toHaveLength(3);

        // Without its gradient the title draws nothing, so the screenshot of its box holds the pixels behind the text.
        await title.evaluate((element: HTMLElement) => {
          element.style.backgroundImage = 'none';
        });
        const box = await title.screenshot();
        const backgrounds = await page.evaluate(async (png) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
          const colors = new Set<string>();
          for (let i = 0; i < data.length; i += 4) colors.add(`rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`);
          return [...colors];
        }, box.toString('base64'));
        expect(backgrounds.length).toBeGreaterThan(0);

        for (const stop of stops) {
          const lowest = Math.min(...backgrounds.map((background) => contrast(stop, background)));
          expect(lowest, `${stop} of the nav title of ${path} at ${width} pixels wide`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  test(`the gradient text is drawn in CanvasText when colours are forced in the ${theme} theme`, async ({ page }) => {
    await useTheme(page, theme);
    await page.emulateMedia({ colorScheme: theme, forcedColors: 'active' });
    for (const path of ['/', modulePage, '/docs/no-such-page']) {
      await open(page, path, 1280);
      const { texts, canvasText } = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.color = 'CanvasText';
        document.body.append(probe);
        const canvasText = getComputedStyle(probe).color;
        probe.remove();
        const texts = [...document.querySelectorAll<HTMLElement>('.text-gradient')]
          .filter((element) => element.checkVisibility({ visibilityProperty: true }))
          .map((element) => {
            const style = getComputedStyle(element);
            return { image: style.backgroundImage, color: style.color };
          });
        return { texts, canvasText };
      });
      expect(canvasText).toMatch(/^rgb\(/);
      expect(texts.length).toBeGreaterThan(0);
      for (const text of texts) {
        expect(text.image).toBe('none');
        expect(text.color).toBe(canvasText);
      }
    }
  });
}

test('the mobile menu holds the focus, closes on Escape and returns the focus to its button', async ({ page }) => {
  await open(page, modulePage, 375);
  const trigger = page.getByRole('button', { name: 'Open Sidebar' });
  const menu = page.locator('#nd-sidebar-mobile');

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(menu.getByRole('button', { name: 'Close Sidebar' })).toBeFocused();

  // The menu holds about 40 links: 60 presses pass its end and start again.
  for (let presses = 0; presses < 60; presses++) {
    await page.keyboard.press('Tab');
    expect(await focusInMenuOrNowhere(page)).toBe(true);
  }
  for (let presses = 0; presses < 5; presses++) {
    await page.keyboard.press('Shift+Tab');
    expect(await focusInMenuOrNowhere(page)).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator('[inert]')).toHaveCount(0);
});

test('a click outside the open mobile menu closes it', async ({ page }) => {
  await open(page, modulePage, 375);
  const menu = page.locator('#nd-sidebar-mobile');
  await page.getByRole('button', { name: 'Open Sidebar' }).click();
  await expect(menu).toBeVisible();
  await page.mouse.click(20, 400);
  await expect(menu).toBeHidden();
  await expect(page.locator('[inert]')).toHaveCount(0);
});

test('search closes on Escape and returns the focus to its button', async ({ page }) => {
  await open(page, modulePage, 1440);
  const trigger = page.locator('#nd-sidebar').getByRole('button', { name: /Search/ });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Search' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('no animation or transition lasts with reduced motion, and the mobile menu still opens and closes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, modulePage, 375);
  const trigger = page.getByRole('button', { name: 'Open Sidebar' });
  const menu = page.locator('#nd-sidebar-mobile');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();

  const longest = await page.evaluate(() => {
    let seconds = 0;
    for (const element of document.querySelectorAll('*')) {
      for (const pseudo of [null, '::before', '::after']) {
        const style = getComputedStyle(element, pseudo);
        for (const duration of `${style.animationDuration},${style.transitionDuration}`.split(',')) {
          seconds = Math.max(seconds, duration.trim().endsWith('ms') ? parseFloat(duration) / 1000 : parseFloat(duration));
        }
      }
    }
    return seconds;
  });
  expect(longest).toBeLessThanOrEqual(0.001);

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const path of ['/', modulePage, '/docs/modules/storage/running-work']) {
  // WCAG 2.1.1: the keyboard scrolls a container only when the container or a descendant takes the focus.
  test(`every container of ${path} that scrolls sideways at 320 pixels wide takes the focus and has a name`, async ({ page }) => {
    await open(page, path, 320);
    const result = await page.evaluate(() => {
      const scrolling = [...document.querySelectorAll<HTMLElement>('main *')].filter((element) => {
        const overflow = getComputedStyle(element).overflowX;
        return (overflow === 'auto' || overflow === 'scroll') && element.scrollWidth > element.clientWidth + 1;
      });
      return {
        count: scrolling.length,
        failures: scrolling
          .filter((element) => element.tabIndex < 0 || !element.getAttribute('role') || !element.getAttribute('aria-label'))
          .map((element) => element.outerHTML.slice(0, 160)),
      };
    });
    expect(result.count).toBeGreaterThan(0);
    expect(result.failures).toEqual([]);
  });
}
