import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SceneOutcomeArt } from "../SceneOutcomeArt";
import { warehouseCallouts } from "./callouts";
import { inventoryScene } from "./index";

const expectations = [
  ["camera", "Ф"],
  ["socks", "Я"],
  ["boat", "Л"],
] as const;

describe("warehouse alphabet follows gift names and starts at receiving", () => {
  for (const [parcel, letter] of expectations) {
    it(`${parcel}: matching location, result text and consequence illustration`, () => {
      const context = {
        parcel,
        recipient: "alva",
        profile: "student",
      } as const;
      const options = inventoryScene.options(context);
      const entrance = options.find((item) => item.id === "entrance")!;
      const wms = options.find((item) => item.id === "wms")!;
      expect(entrance.label).toContain(parcel === "boat" ? "Разместить лодку" : "Разместить коробку");
      expect(wms.result.join(" ")).toContain(parcel === "boat" ? "Лодку быстро погрузили" : "Коробку быстро погрузили");
      const host = document.createElement("div");
      host.innerHTML = renderToStaticMarkup(
        <inventoryScene.Art
          context={context}
          showResult={false}
          onSelect={() => {}}
        />,
      );
      const marker = host.querySelector<HTMLElement>(
        '[data-hotspot="alphabet"]',
      )!;
      expect(parseFloat(marker.style.left)).toBeCloseTo(warehouseCallouts(parcel).alphabet.x * 100);
      expect(parseFloat(marker.style.top)).toBeCloseTo(warehouseCallouts(parcel).alphabet.y * 100);
      expect(marker.querySelector("span")?.textContent).toBe("2");
      expect(marker.title).toBe(`Стеллаж «${letter}»`);
      expect(marker.getAttribute("aria-label")?.replaceAll(" ", " ")).toContain("по первым буквам");
      for (const [id, point] of Object.entries(warehouseCallouts(parcel)).filter(([id]) => id !== "alphabet")) {
        const unchanged = host.querySelector<HTMLElement>(
          `[data-hotspot="${id}"]`,
        )!;
        expect(parseFloat(unchanged.style.left)).toBeCloseTo(point.x * 100);
        expect(parseFloat(unchanged.style.top)).toBeCloseTo(point.y * 100);
      }
      const option = inventoryScene
        .options(context)
        .find((option) => option.id === "alphabet")!;
      expect(option.label.replaceAll(" ", " ")).toContain(`стеллаж «${letter}»`);
      expect(option.result.join(" ").replaceAll(" ", " ")).toContain("оказались в разных концах склада");
      expect(option.result).toHaveLength(2);
      expect(option.score).toEqual({ energy: -3, empathy: 0, efficiency: -1 });
      host.innerHTML = renderToStaticMarkup(
        <SceneOutcomeArt
          scene="inventory"
          selectedId="alphabet"
          context={context}
        />,
      );
      expect(host.querySelector("img")?.getAttribute("src")).toBe(
        parcel === "socks" ? "/scene-art/berries-v1/alphabet.webp" : `/scene-art/warehouse-results-v4/outcome-alphabet-${context.parcel}.webp`,
      );
      expect(host.querySelector("img")?.alt).toContain("закрытой коробке");
      expect(host.querySelector("img")?.alt).not.toContain(`буквой ${letter}`);
    });
  }
});
