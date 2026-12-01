import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`all four loading places remain reachable at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/scenes.html?scene=compact&parcel=camera");
    await expect(page.getByTestId("scene-question")).toBeVisible();
    const stage = page.locator('[data-world-scene="compact"]');
    const plane = stage.locator('[data-world-plane]');
    await expect(plane).toBeVisible();
    const stageBox = await stage.boundingBox();

    if (!stageBox) throw new Error("Missing truck stage bounds");





    await expect(stage.locator("figcaption")).toHaveCount(0);
    for (const n of [1, 2, 3, 4]) {
      const button = stage.locator(`[data-hotspot="place-${n}"]`);
      const box = await button.boundingBox();
      if (!box) throw new Error(`Missing loading place ${n}`);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(stageBox.x - 1);
      expect(box.x + box.width).toBeLessThanOrEqual(stageBox.x + stageBox.width + 1);
      await button.focus();
      expect(await button.evaluate((node) => {
        const b = node.getBoundingClientRect();
        return node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
      })).toBe(true);
    }
    await stage.locator('[data-hotspot="place-4"]').press("Enter");
    await expect(page.locator('[data-result-heading="place-4"]')).toBeVisible();
  });
}
