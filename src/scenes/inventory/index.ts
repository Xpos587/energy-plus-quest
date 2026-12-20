import { berryCopy } from "../../game/berryCopy";
import { parcelNames } from "../names";
import { scenarioParagraph } from "../../game/scenarioDocument";
import type { SceneContext, SceneDefinition, SceneOption } from "../types";
import { inventoryAlphabet } from "./alphabet";
import { InventoryArt } from "./InventoryArt";
import { warehouseZone } from "./warehouseZones";

const branches = [
  {
    id: "entrance",
    label: "4FCD4F75",
    results: ["126E10DA"],
    scoreId: "24A59A28",
    score: { energy: -2, empathy: -1, efficiency: 0 },
  },
  {
    id: "alphabet",
    label: "26CAA917",
    results: ["01E19BE1"],
    scoreId: "0DDE5C3A",
    score: { energy: -3, empathy: 0, efficiency: -1 },
  },
  {
    id: "keeper",
    label: "50B1777D",
    results: ["4341C888-text", "7CABB462"],
    scoreId: "3B214E47",
    score: { energy: 1, empathy: 4, efficiency: -3 },
  },
  {
    id: "wms",
    label: "277603D2",
    results: ["7DC9A705", "757D6707"],
    scoreId: "385D8024",
    score: { energy: 4, empathy: 4, efficiency: 5 },
  },
] as const;

// Notion «Копирайтинг», редакция 01.12.
export const inventoryRewrites: Record<string, string> = {
  "4FCD4F75": "Разместить (коробку) в свободной ячейке у входа, чтобы она не мешала разгружать другие товары.",
  "126E10DA": "Хранить подарок здесь можно, но забирать его будет неудобно. При подготовке грузов к отправке сотрудникам пришлось пройти через весь склад.",
  "01E19BE1": "На первый взгляд, все логично. Только грузы, которые нужно было отправить вместе на барже, оказались в разных концах склада. Работники склада сбились с ног и потратили дополнительное время на сборку общей партии.",
  "26CAA917": "Распределим грузы по первым буквам их названий. (Подарок) отправим на стеллаж «(буква)», чтобы потом не пришлось искать (его) по всему складу.",
  "50B1777D": "Посоветоваться со старшим кладовщиком, который хорошо знает склад и поможет найти подходящее место для (подарка).",
  "277603D2": "Воспользоваться умной системой управления складом.",
  "7CABB462": "Жаль, что решение осталось только у него в голове: он не рассказал о (подарке) коллегам из новой смены. Им пришлось срочно собирать груз на баржу. Сменщики с трудом нашли нужный подарок — и отправка (подарка) на причал задержалась.",
  "7DC9A705": "За работу взялась система Inventory. Это цифровой мозг современного промышленного склада, или\u00a0WMS-система на профессиональном языке логистов. Она знает, где хранятся товары,\u00a0и подсказывает сотрудникам, куда сложить прибывший груз, как его найти и отгрузить.",
  // Teo 08.12 (business review).
  "757D6707": "Система выбрала оптимальное место — ближе к зоне отгрузки. (Коробку) быстро погрузили и отвезли на причал первой машиной.",
};

export function inventoryOptions(context: SceneContext): SceneOption[] {
  const name = parcelNames[context.parcel];
  const resolve = (id: string) =>
    berryCopy(context.parcel, (inventoryRewrites[id] ?? scenarioParagraph(id))
      .replaceAll("(коробку)", context.parcel === "boat" ? "лодку" : "коробку")
      .replaceAll("(Коробку)", context.parcel === "boat" ? "Лодку" : "Коробку")
      .replaceAll("(сюрприза)", name.genitive)
      .replaceAll("(сюрприз)", name.accusative)
      .replaceAll("(Подарок)", name.accusative[0].toUpperCase() + name.accusative.slice(1))
      .replaceAll("(его)", { он: "его", она: "ее", они: "их" }[name.pronoun])
      .replaceAll("(подарок)", name.accusative)
      .replaceAll("(подарке)", name.prepositional)
      .replaceAll("(подарка)", name.genitive)
      .replaceAll("(буква)", inventoryAlphabet[context.parcel].letter)
      .replace(
        "в середине/в конце (в зависимости от первой буквы слова названия подарка – Н, Л, Ф)",
        inventoryAlphabet[context.parcel].resultPosition,
      ));
  return branches.map(({ id, label, results, scoreId, score }) => ({
    id,
    label: resolve(label),
    accessibleDescription: warehouseZone(id, context).description,
    result: results.flatMap((id) => resolve(id).split(" Работники склада").map((part, i) => (i ? `Работники склада${part}` : part))),
    score: { ...score },
    sourceIds: [label, ...results, scoreId],
  }));
}

export const inventoryScene: SceneDefinition = {
  id: "inventory",
  number: 3,
  title: scenarioParagraph("4A260F2F", "structure").replace("Сцена 3. ", ""),
  product: scenarioParagraph("312158D0", "structure").replace("Целевой продукт: ", ""),
  intro: () => ["Ваш подарок наконец приехал на склад в Лабытнанги. Здесь он проведет пару дней, а потом отправится на барже дальше на Север. Давайте решим, где его разместить."],
  options: inventoryOptions,
  Art: InventoryArt,
};
