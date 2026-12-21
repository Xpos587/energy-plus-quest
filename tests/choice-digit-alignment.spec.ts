import { expect, test } from "@playwright/test";
import sharp from "sharp";

// Measure painted digits, not the font's line box or the decorative pin tail.
for (const [scene, selector, count] of [
  ["crane", "[data-quay-pin] > span", 3],
  ["compact", "[data-layout-badge]", 5],
  ["inventory", "[data-world-scene=inventory] button[data-hotspot]", 4],
] as const) {
  test(`${scene} numbers are centred within their badges`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/scenes.html?scene=${scene}&parcel=socks&recipient=khor`);
    const chips = page.locator(selector);
    await expect(chips).toHaveCount(count);
    await expect(chips.first()).toBeVisible();
    if (scene === "inventory") {
      await page.locator("[data-world-plane] picture img").evaluate((img: HTMLImageElement) => img.decode());
    }
    await page.evaluate(() => document.fonts.ready);
    const { data, info } = await sharp(await page.screenshot({ scale: "css" }))
      .removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const chip of await chips.all()) {
      const box = (await chip.boundingBox())!;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      const rows = [];
      // The interior is blue with white text, reversed on the warehouse map.
      for (let y = Math.round(cy) - 8; y < Math.round(cy) + 8; y++) {
        for (let x = Math.round(cx) - 6; x < Math.round(cx) + 6; x++) {
          const red = data[(y * info.width + x) * info.channels];
          if (scene === "inventory" ? red < 120 : red > 160) rows.push(y);
        }
      }
      expect(rows.length).toBeGreaterThan(0);
      const inkCenter = (rows[0] + rows[rows.length - 1] + 1) / 2;
      expect(Math.abs(inkCenter - cy), await chip.innerText()).toBeLessThanOrEqual(1.1);
    }
  });
}
