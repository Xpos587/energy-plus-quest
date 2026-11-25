import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

for (const carrier of ["old", "old4", "crew"] as const) {
  for (const [width, height] of [[390, 844], [1024, 768], [1440, 900]] as const) {
    test(`boat too large for place 3 keeps ${carrier} cab at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/scenes.html?scene=compact&parcel=boat&recipient=alva&carrier=${carrier}`);
      const next = page.getByRole("button", { name: /^(Далее|К выбору)$/ });
      for (let i = 0; i < 20 && await next.isVisible(); i++) await next.click();
      await page.locator('[data-hotspot="place-3"]').click();
      await page.locator("[data-choice-confirm]").click();
      const result = page.locator('[data-failure-art="boat-place-3"]');
      await expect(result).toBeVisible();
      const image = result.locator("img:visible");
      await expect(image).toHaveJSProperty("complete", true);
      const currentSrc = await image.evaluate((node: HTMLImageElement) => node.currentSrc);
      expect(currentSrc).toContain(`boat-zone3-no-fit-tall-${carrier}-v50.webp`);
      expect(await image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
      // Owner 25.11: no grey bands — the picture fills the stage.
      const [box, art] = [await result.boundingBox(), await image.boundingBox()];
      expect(Math.abs(box!.height - art!.height)).toBeLessThan(2);
      expect(Math.abs(box!.width - art!.width)).toBeLessThan(2);
      expect(await image.evaluate((node) => getComputedStyle(node).objectFit)).toBe("cover");
      await mkdir(".tmp-work/compact-place3", { recursive: true });
      await page.screenshot({ path: `.tmp-work/compact-place3/boat-place-3-${carrier}-${width}.png` });
    });
  }
}
