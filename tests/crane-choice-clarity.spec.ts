import { expect, test, type Page } from '@playwright/test';

// Owner 19.11: on the quay it must be obvious where to tap and who Ivan and Petr are, on a phone too.
const box = async (page: Page, selector: string) => (await page.locator(selector).boundingBox())!;
const overlap = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
  test(`${viewport.width}x${viewport.height}: numbered pins are the only choice UI`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/scenes.html?scene=crane&parcel=socks&recipient=alva');
    await expect(page.locator('[data-artwork-ready="true"]')).toBeVisible();
    await page.waitForTimeout(600);

    // Call 21.11: only numbers on the map (as the warehouse); the pins are the only choice UI.
    for (const [id, word] of [['rush', '1'], ['petr', '2'], ['remote', '3']])
      await expect(page.locator(`[data-quay-pin="${id}"]`)).toHaveText(word);
    await expect(page.locator('[data-scene-choice]')).toHaveCount(0);
    await expect(page.locator('[data-layer="ladder"]')).toHaveCount(0);
    const stage = await box(page, '[data-world-scene="crane"]');
    const chips = await Promise.all(['remote', 'rush', 'petr'].map((id) => box(page, `[data-quay-pin="${id}"] > span`)));
    for (const chip of chips) {
      // Every chip stays on the picture, never under the sheet below it.
      expect(chip.x).toBeGreaterThanOrEqual(stage.x - 1);
      expect(chip.x + chip.width).toBeLessThanOrEqual(stage.x + stage.width + 1);
      expect(chip.y).toBeGreaterThanOrEqual(stage.y - 1);
      expect(chip.y + chip.height).toBeLessThanOrEqual(stage.y + stage.height + 1);
    }
    for (let i = 0; i < chips.length; i++)
      for (let j = i + 1; j < chips.length; j++) expect(overlap(chips[i], chips[j]), `chips ${i} ${j}`).toBe(false);

    for (const id of ['remote', 'rush', 'petr']) {
      const hotspot = await box(page, `[data-hotspot="${id}"]`);
      expect(Math.min(hotspot.width, hotspot.height)).toBeGreaterThanOrEqual(44);
    }
    // Owner 23.11: no zoom on a phone — the stage is at least the whole 3:2 quay tall (owner 25.11: taller stages fill
    // leftover height with painted grass/water, never a closer crop) and keeps its size with an open card (below).
    if (viewport.width < 900) expect(stage.height).toBeGreaterThanOrEqual(viewport.width / 1.5 - 1);

    // Pin → card: picking a pin opens its card and presses the pin.
    await page.locator('[data-hotspot="petr"]').click();
    await expect(page.locator('[data-choice-inspection="petr"]')).toBeVisible();
    expect(await box(page, '[data-world-scene="crane"]')).toEqual(stage);
    await expect(page.locator('[data-hotspot="petr"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-choice-confirm]')).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'К причалу' }).click();

    // Pin → card: the remote signal is drawn with moving packets.
    await page.locator('[data-hotspot="remote"]').click();
    await expect(page.locator('[data-choice-inspection="remote"]')).toBeVisible();
    await expect(page.locator('[data-choice-confirm]')).toBeInViewport({ ratio: 1 });
    const packets = page.locator('[data-barge-packets]');
    await expect(packets).toHaveCount(1);
    expect(await packets.evaluate((node) => getComputedStyle(node).animationName)).not.toBe('none');
  });
}

test('reduced motion: the remote signal packets stand still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/scenes.html?scene=crane&parcel=socks&recipient=alva');
  await page.locator('[data-hotspot="remote"]').click();
  const packets = page.locator('[data-barge-packets]');
  await expect(packets).toHaveCount(1);
  expect(await packets.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
  await context.close();
});

for (const [width, height] of [[320, 568], [390, 844], [1440, 900]]) {
  test(`walking routes stay distinct behind the quay scenery at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/scenes.html?scene=crane&parcel=camera&recipient=alva');
    for (const [id, fill, pattern] of [['rush', 'rgb(255, 255, 255)', '7px, 13px'], ['petr', 'rgb(80, 227, 220)', '1px, 12px']]) {
      await page.locator(`[data-hotspot="${id}"]`).click();
      const steps = page.locator(`[data-barge-route="${id}"]`);
      await expect(steps).toHaveCSS('vector-effect', 'non-scaling-stroke');
      await expect(steps).toHaveCSS('stroke', fill);
      await expect(steps).toHaveCSS('stroke-width', '3.5px');
      await expect(steps).toHaveCSS('stroke-dasharray', pattern);
      const ink = steps.locator('..').locator('path').first();
      await expect(ink).toHaveCSS('stroke', 'rgb(23, 60, 85)');
      await expect(ink).toHaveCSS('vector-effect', 'non-scaling-stroke');
      await expect(ink).toHaveCSS('stroke-width', '7px');
      expect(await steps.evaluate(el => el.closest('svg')!.nextElementSibling?.getAttribute('data-layer'))).toBe('occluder');
      await expect(steps.locator('..')).not.toHaveCSS('animation-name', 'none');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(steps.locator('..')).toHaveCSS('animation-name', 'none');
      await page.getByRole('button', { name: 'К причалу' }).click();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  });
}
