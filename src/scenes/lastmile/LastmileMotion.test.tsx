import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const art = vi.hoisted(() => ({ lastmileChoiceArtwork: { width: 2400, height: 1800 } as Record<string, unknown> }));
vi.mock("./expandedArtwork", () => art);

import { LastmileMotion } from "./LastmileMotion";

it("keeps the static map usable without optional motion layers", () => {
  expect(renderToStaticMarkup(<LastmileMotion />)).toBe("");
});

it("never paints a broken sprite: hidden until loaded, one retry, then stays hidden", async () => {
  const box = { x: 0, y: 0, w: 10, h: 10, image: "a.webp" };
  art.lastmileChoiceArtwork.motion = { floes: box, barge: box, rover: box, "pipe-carrier": box, rotor: { ...box, frames: 12 } };
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement("div");
  await act(async () => createRoot(host).render(<LastmileMotion />));
  const rotor = () => host.querySelector<HTMLImageElement>("[data-lastmile-motion] div img")!;
  expect(rotor().style.visibility).toBe("hidden");
  await act(async () => rotor().dispatchEvent(new Event("error")));
  expect(rotor().getAttribute("src")).toContain("artwork-retry=1");
  await act(async () => rotor().dispatchEvent(new Event("error")));
  expect(rotor().getAttribute("src")).toContain("artwork-retry=1");
  expect(rotor().style.visibility).toBe("hidden");
  await act(async () => rotor().dispatchEvent(new Event("load")));
  expect(rotor().style.visibility).toBe("");
  delete art.lastmileChoiceArtwork.motion;
});
