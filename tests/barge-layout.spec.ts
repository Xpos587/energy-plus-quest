import { test, expect } from '@playwright/test';
// The quay outcome animation is covered by barge-flow; here the result comes at once.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const captures = process.env.BARGE_CAPTURE_DIR ?? '.tmp-work/barge-style-after';

for (const parcel of ['camera', 'socks', 'boat']) {
  for (const id of ['rush', 'petr', 'remote']) {
    test(`${parcel} ${id}: choice, consequence, revise, continue`, async ({ page }, info) => {
      await page.goto(`/scenes.html?scene=crane&parcel=${parcel}&recipient=alva`);
      await page.locator('img').evaluateAll(async images => {
        await Promise.all(images.map(image => (image as HTMLImageElement).decode().catch(() => {})));
      });
      if (id === 'rush') await page.screenshot({ path: `${captures}/${info.project.name}-${parcel}-choice.png` });
      const choice = page.locator(`[data-hotspot="${id}"]`);
      const confirm = page.locator('[data-choice-confirm]');
      await choice.click();
      await confirm.click();
      await expect(page.locator('[data-result-reader]')).toBeVisible();
      await expect(page.locator(`[data-barge-art][data-crane-result="${id}"][data-artwork-ready="true"]`)).toBeVisible();
      await page.screenshot({ path: `${captures}/${info.project.name}-${parcel}-${id}.png` });
      await page.getByRole('button', { name: 'Изменить выбор', exact: true }).scrollIntoViewIfNeeded();
      await expect(page.getByRole('button', { name: 'Изменить выбор', exact: true })).toBeInViewport({ ratio: 1 });
      await page.getByRole('button', { name: 'Изменить выбор', exact: true }).click();
      await expect(page.locator('[data-result-reader]')).toHaveCount(0);
      await choice.click();
      await confirm.click();
      await expect(page.locator('[data-result-reader]')).toBeVisible(); // page through only once the result is there
      // One footer button. Font/layout measurement can change its label from «Читать дальше»
      // to «Дальше…» between two automation actions, without changing what the player clicks.
      const next = page.getByRole('button', { name: /^(Читать дальше|Дальше: последняя миля)$/ });
      for (let n = 0; n < 30 && await next.isVisible(); n++) {
        await next.scrollIntoViewIfNeeded();
        await expect(next).toBeInViewport({ ratio: 1 });
        await next.click();
      }
      await expect(page.locator('[data-scene="lastmile"]')).toBeVisible();
      // Teo 05.12: the last-mile story sits on its choice screen; there is no separate reading step.
      await expect(page.locator('[data-testid="scene-question"]')).toBeVisible();
      await page.screenshot({ path: `${captures}/${info.project.name}-${parcel}-${id}-lastmile.png` });
    });
  }
}
