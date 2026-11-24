import { expect, test } from '@playwright/test';

test('Petr can be confirmed immediately on slow 3G without displaying an unloaded animation frame', async ({ page, context }) => {
  test.setTimeout(90_000);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto('/scenes.html?scene=crane&parcel=camera&recipient=alva');
  const quay = page.locator('[data-world-scene=crane]');
  await expect(quay).toHaveAttribute('data-artwork-ready', 'true');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000,
  });
  const frames = await quay.evaluateHandle(stage => {
    const seen = { missing: new Set<string>(), loadedGift: false };
    function sample() {
      if (stage.hasAttribute('data-crane-result')) return;
      if (stage.hasAttribute('data-playing')) {
        for (const image of stage.querySelectorAll('img')) {
          if (!image.checkVisibility({ visibilityProperty: true })) continue;
          const layer = image.closest<HTMLElement>('[data-layer]')?.dataset.layer ?? 'plate';
          if (!image.complete || !image.naturalWidth) seen.missing.add(layer);
          else if (layer === 'box') seen.loadedGift = true;
        }
      }
      requestAnimationFrame(sample);
    }
    sample();
    return seen;
  });
  await page.locator('[data-hotspot=petr]').click();
  await page.locator('[data-choice-confirm]').click();
  await expect(quay.locator('[data-artwork-status=loading]')).toBeVisible();
  await expect(quay.locator(':scope > div').first()).toBeVisible(); // the last complete quay stays painted
  await expect(quay).toHaveAttribute('data-crane-result', 'petr', { timeout: 75_000 });
  expect(await frames.evaluate(({ missing, loadedGift }) => ({ missing: [...missing], loadedGift })))
    .toEqual({ missing: [], loadedGift: true });
});
