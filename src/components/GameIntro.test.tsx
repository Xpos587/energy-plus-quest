import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../App";
import { GameIntro } from "./GameIntro";
import { scenarioParagraph } from "../game/scenarioDocument";

const mounts: Array<() => void> = [];
afterEach(async () => { for (const dispose of mounts.splice(0)) await act(dispose); localStorage.clear(); vi.unstubAllGlobals(); });
async function render(element: React.ReactNode, compact = false) {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: compact, addEventListener() {}, removeEventListener() {} }));
  const host = document.createElement("div"); document.body.append(host);
  const root = createRoot(host); mounts.push(() => { root.unmount(); host.remove(); });
  await act(async () => root.render(element)); return host;
}
it("keeps canonical exposition in two mobile states before starting", async () => {
  const start = vi.fn(); const host = await render(<GameIntro onStart={start} />, true);
  if (host.querySelector("[data-intro-enter]")) await act(async () => host.querySelector<HTMLButtonElement>("[data-intro-enter]")!.click());
  expect(host.textContent).toContain("Главное правило в\u00a0логистике\u00a0— все грузы важны");
  expect(host.textContent).not.toContain(scenarioParagraph("38763B42"));
  expect(host.textContent).not.toContain(scenarioParagraph("4C9AA992"));
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  expect(start).not.toHaveBeenCalled();
  expect(host.textContent).toContain("В игре вы будете решать задачи, с которыми сталкивается каждый логист.");
  expect(host.textContent).toContain("Ваши решения принесут вам баллы по трем шкалам:");
  expect(host.textContent).not.toContain("В начале игры выберите отправителя"); // Teo 04.12: callout removed
  expect(host.querySelectorAll("li")).toHaveLength(3);
  expect(host.textContent).toContain("За экономию сил, топлива или денег");
  expect(host.textContent).toContain("За заботу о героях игры");
  expect(host.textContent).toContain("За быструю доставку и оптимальное распределение ресурсов");
  expect(host.textContent).not.toContain("многотонная турбина");
  if (host.querySelector('[data-intro-next]')) await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-start]')!.click());
  expect(start).toHaveBeenCalledOnce();
});
it("reveals the same metric explanation progressively on desktop", async () => {
  const host = await render(<GameIntro onStart={() => {}} />);
  if (host.querySelector("[data-intro-enter]")) await act(async () => host.querySelector<HTMLButtonElement>("[data-intro-enter]")!.click());
  expect(host.textContent).toContain("Главное правило в\u00a0логистике\u00a0— все грузы важны");
  expect(host.querySelector("[aria-label=\"Показатели\"]")).toBeNull();
  expect(host.querySelectorAll("[aria-label=\"Этапы доставки в игре\"] li")).toHaveLength(5);
  expect(host.querySelector<HTMLImageElement>('img[src*="route-v2/warehouse.webp"]')).not.toBeNull();
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  expect(host.querySelectorAll("li")).toHaveLength(3);
  expect(host.querySelector("h1")?.textContent).toBe("Маршрутный лист");
  expect(host.textContent).toContain("В игре вы будете решать задачи, с которыми сталкивается каждый логист.");
});
it("introduces a fresh game before profile and remembers dismissal after reload", async () => {
  let host = await render(<App />);
  expect(host.querySelector('[data-intro-enter]')).not.toBeNull();
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-enter]')!.click());
  if (host.querySelector('[data-intro-next]')) await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-start]')!.click());
  expect(host.textContent).toContain("Студент");
  expect(host.textContent).not.toContain("нажмите на вариант");
  host = await render(<App />);
  expect(host.querySelector('[data-intro-start]')).toBeNull();
  expect(host.textContent).toContain("Профессиональный логист");
});

it("returns from sender selection to the introduction and resumes preparation", async () => {
  window.scrollTo = vi.fn();
  const host = await render(<App />);
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-enter]')!.click());
  if (host.querySelector('[data-intro-next]')) await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-start]')!.click());
  expect(host.querySelector("h1")?.textContent).toBe("Кто ты?");
  const back = Array.from(host.querySelectorAll("button")).find(button => button.textContent?.trim() === "Назад")!;
  await act(async () => back.click());
  // Back returns to the route sheet the player just left, not the cover.
  expect(host.querySelector("[data-intro-start]")).not.toBeNull();
  expect(host.querySelectorAll("li")).toHaveLength(3);
  expect(host.textContent).toContain("За экономию сил, топлива или денег");
  expect(host.textContent).toContain("За заботу о героях игры");
  expect(host.textContent).toContain("За быструю доставку и оптимальное распределение ресурсов");
  if (host.querySelector('[data-intro-next]')) await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-start]')!.click());
  expect(host.querySelector("h1")?.textContent).toBe("Кто ты?");
  await act(async () => host.querySelector<HTMLButtonElement>('[data-choice="student"]')!.click());
  expect(host.querySelector("h1")?.textContent).toBe("Кому отправим подарок?");
  await act(async () => Array.from(host.querySelectorAll("button")).find(button => button.textContent?.trim() === "Назад")!.click());
  await act(async () => Array.from(host.querySelectorAll("button")).find(button => button.textContent?.trim() === "Назад")!.click());
  expect(host.querySelector("[data-intro-start]")).not.toBeNull();
});

it("shows all metric meanings without extra controls before starting", async () => {
  const start = vi.fn();
  const host = await render(<GameIntro onStart={start} />);
  expect(host.querySelector('img[src*="opening/dispatch-v1.png"]')).toBeNull();
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-enter]')!.click());
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-next]')!.click());
  const meanings = Array.from(host.querySelectorAll<HTMLElement>('li span'));
  expect(meanings.map(node => node.textContent)).toEqual([
    "За экономию сил, топлива или денег.", "За заботу о героях игры.", "За быструю доставку и оптимальное распределение ресурсов.",
  ]);
  for (const meaning of meanings) expect(meaning.closest('[hidden]')).toBeNull();
  expect(host.querySelector('button[aria-controls^="intro-metric-"]')).toBeNull();
  expect(start).not.toHaveBeenCalled();
  expect(host.querySelector<HTMLButtonElement>('[data-intro-start]')!.disabled).toBe(false);
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-start]')!.click());
  expect(start).toHaveBeenCalledOnce();
});

it("opens the approved illustrated cover before both authored briefings and returns to it", async () => {
  const start = vi.fn();
  const host = await render(<GameIntro onStart={start} />);
  expect(host.querySelector('[data-intro-enter]')).not.toBeNull();
  expect(host.querySelector('img[src*="revision-15/intro-wide"]')).not.toBeNull();
  expect(host.textContent).not.toContain("многотонная турбина");
  await act(async () => host.querySelector<HTMLButtonElement>('[data-intro-enter]')!.click());
  expect(host.textContent).toContain("Главное правило в\u00a0логистике\u00a0— все грузы важны");
  await act(async () => Array.from(host.querySelectorAll('button')).find(button => button.textContent?.trim() === 'Назад')!.click());
  expect(host.querySelector('[data-intro-enter]')).not.toBeNull();
  expect(start).not.toHaveBeenCalled();
});
