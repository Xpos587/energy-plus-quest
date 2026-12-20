import { expect, test } from "@playwright/test";
import { openInventory } from "./inventory-fixture";

for (const [parcel, letter] of [
  ["camera", "Ф"],
  ["socks", "Я"],
  ["boat", "Л"],
] as const) {
  test(`${parcel}: alphabet marker, sign and result refer to the same gift`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openInventory(page, parcel);
    const image = page.locator("[data-world-plane] > picture img");
    await image.evaluate((element: HTMLImageElement) => element.decode());
    await expect(image).toHaveAttribute(
      "src",
      /inventory-master-v16-tall\.webp$/,
    );
    await expect(
      page.locator(
        "[data-warehouse-annotations] text, [data-warehouse-annotations] rect:not([mask], mask > rect)",
      ),
    ).toHaveCount(0);
    const marker = page.locator('[data-hotspot="alphabet"]');
    await expect(marker).toHaveAttribute(
      "aria-label",
      new RegExp(`буква ${letter}`),
    );
    await marker.click();
    await expect(
      page.locator('[data-hotspot="alphabet"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await page.locator("[data-choice-confirm]").click();
    const result = page.locator("[data-scene-consequence] img");
    await result.evaluate((element: HTMLImageElement) => element.decode());
    await expect(result).toHaveAttribute(
      "src",
      parcel === "socks" ? /berries-v1\/alphabet\.webp$/ : new RegExp(`outcome-alphabet-${parcel}.webp$`),
    );
    await expect(result).toHaveAttribute("alt", /по алфавиту/);
  });
}
