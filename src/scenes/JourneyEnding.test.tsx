import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { JourneyEnding } from "./JourneyEnding";

it.each(["alva", "khor", "arseniy"] as const)(
  "renders all three gift resolutions for %s",
  async (recipient) => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const host = document.createElement("div");
    const root = createRoot(host);
    try {
      for (const parcel of ["socks", "boat", "camera"] as const) {
        await act(async () =>
          root.render(
            <JourneyEnding
              context={{ profile: "student", recipient, parcel }}
              scores={{ energy: 0, empathy: 0, efficiency: 0 }}
              onRestart={() => {}}
            />,
          ),
        );
        const art = host.querySelector<HTMLImageElement>(
          "[data-resolution-art]",
        );
        expect(art?.getAttribute("src")).toContain(parcel === "socks" ? `berries-v1/${recipient}.webp` : `${recipient}-${parcel}`);
        if (parcel === "socks" && recipient === "khor") expect(host.textContent).toContain("но с наступлением");
        expect(art?.alt).toBeTruthy();
        expect(host.textContent).toContain("Миссия выполнена");
        expect(host.textContent).not.toContain("(для");
      }
    } finally {
      await act(async () => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);

it("continues the delivered gift to a certificate before restart or the Energy+ site", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const restart = vi.fn();
  try {
    await act(async () =>
      root.render(
        <JourneyEnding
          context={{ profile: "student", recipient: "alva", parcel: "boat" }}
          scores={{ energy: 1, empathy: 5, efficiency: 2 }}
          onRestart={restart}
        />,
      ),
    );
    expect(host.textContent).toContain(
      "Миссия выполнена: вы успешно доставили подарок! Сюрприз по-настоящему порадовал Майму.",
    );
    expect(host.textContent).toContain(
      "Она теперь сможет путешествовать по реке и рыбачить в удовольствие!",
    );
    expect(host.textContent).not.toContain("(для лодки)");
    expect(host.textContent).not.toContain("Пройти заново");
    await act(async () => host.querySelector("button")!.click());
    expect(restart).not.toHaveBeenCalled();
    expect(host.querySelector("[data-logist-certificate]")).not.toBeNull();
    expect(host.textContent).toContain("Вы — сердце логистики!");
    expect(host.textContent).toContain("Вы не только сделали сюрприз Майме.");
    expect(document.activeElement).toBe(host.querySelector("h1"));
    const restartButton = [...host.querySelectorAll("button")].find(
      (button) => button.getAttribute("aria-label") === "Пройти заново",
    )!;
    expect(
      host.querySelector('a[aria-label="Сайт «Энергии+»"]')?.getAttribute("href"),
    ).toBe("https://e-plus.media/");
    await act(async () => restartButton.click());
    expect(restart).toHaveBeenCalledOnce();
    /* Every network gets the public result page, whose preview card carries the picture. */
    for (const prefix of ["https://t.me/share/url", "https://vk.com/share.php", "https://max.ru/:share"])
      expect(
        decodeURIComponent(host.querySelector(`a[href^="${prefix}"]`)!.getAttribute("href")!),
      ).toMatch(/\/r\/[a-z]+-[a-z]+\//);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

it.each([
  [
    "student",
    { energy: -1, empathy: -2, efficiency: -3 },
    "Вы — логист будущего.",
  ],
  [
    "professional",
    { energy: -1, empathy: -2, efficiency: -3 },
    "Вы — настоящий мистер Энергия!",
  ],
  [
    "student",
    { energy: 1, empathy: 2, efficiency: 3 },
    "Вы — логистический гик!",
  ],
  [
    "professional",
    { energy: 3, empathy: 3, efficiency: 3 },
    "Вы — настоящий мистер Энергия!",
  ],
] as const)(
  "selects canonical profile for %s with %o",
  async (profile, scores, title) => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const host = document.createElement("div");
    const root = createRoot(host);
    try {
      await act(async () =>
        root.render(
          <JourneyEnding
            context={{ profile, recipient: "arseniy", parcel: "camera" }}
            scores={scores}
            onRestart={() => {}}
          />,
        ),
      );
      await act(async () => host.querySelector("button")!.click());
      expect(host.querySelector("h1")?.textContent).toBe(title);
      expect(host.textContent).not.toContain("(ссылка сайт/страницу HH)");
    } finally {
      await act(async () => root.unmount());
      vi.unstubAllGlobals();
    }
  },
);
