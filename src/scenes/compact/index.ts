import { berryCopy } from "../../game/berryCopy";
import type { ParcelId } from "../../game/types";
import { parcelNames, recipientNames } from "../names";
import { scenarioParagraph } from "../../game/scenarioDocument";
import type { SceneDefinition } from "../types";
import { CompactArt } from "./CompactArt";

// Canonical block IDs preserve the document's role boundaries and provenance.
const outcomes: Record<ParcelId, readonly (readonly [readonly string[], readonly string[], readonly [number, number, number]])[]> = {
  socks: [
    [["16DAA849"], ["2FB0A4C8", "26AE4BE6", "07A275B9"], [0, -4, -1]],
    [["0366EE7A"], ["1ED770F9", "4A15D234", "422DF540"], [3, 3, 1]],
    [["5763185A"], ["5BAC2CE4", "77431D49", "64C78063"], [2, 2, 4]],
    [["576D051B"], ["0C69C3EA", "508D9916", "6336B9DB"], [-3, -3, -3]],
    [["1902BCFF"], ["7C0CBD33", "0FC34C29", "524D7378"], [2, 3, 4]],
  ],
  camera: [
    [["439C34AA"], ["5AEF4B53", "29298F70", "3A707ED3"], [-1, 0, -3]],
    [["41C1FFD6"], ["4A808C42", "40919FCF", "2DACAE41"], [2, 0, 1]],
    [["4A2E0642"], ["62B2FDA6", "07B9A3D2", "77CE72F2"], [2, 1, 3]],
    [["56E43720"], ["0C2399CD", "4CCFF269", "60939509"], [-3, -1, -3]],
    [["638A81E0"], ["53ACFC62", "2E5B1179", "76BA0893"], [1, 1, 4]],
  ],
  boat: [
    [["1A23B1CD"], ["5D1E5655", "6FE2E3A0", "6E436EC7"], [-2, 4, -5]],
    [["4E1FC015"], ["3318C9E2", "5905BE4A", "4C61F8E5"], [-3, -3, -4]],
    [["5570254C"], ["08525834", "5A0E68A7", "75D1BD7C"], [-4, -5, -5]],
    [["6083A47F"], ["354A961F", "096DF204", "59EA3342"], [-3, 3, 4]],
    [["0982F968"], ["720FF093", "688D2818", "0A4801C1"], [-4, 3, 5]],
  ],
};
const labels = ["31D20510", "046AB51D", "50E6D7F5", "490391EF", "381A07B3"];
const accessibleDescriptions = [
  "Над ящиками с гирями у задних дверей. Креплений нет.",
  "Над ящиком с посудой. На стенке есть стропа.",
  "Небольшая ниша над коробками в середине кузова. Есть стропа.",
  "Высокое место у передней стенки, рядом с подушками. На стенке есть стропы.",
  "Цифровая система подберет место по размеру груза.",
];
const compactIntro =
  "Место подобрала цифровая система Compact Logotech. Она рассчитывает, как разместить грузы в кузове, вагоне или контейнере компактно и с равномерной нагрузкой на оси.";
/** Copy rewrites requested by the customer (29.10). docs/scenario.md stays the
 * canonical source; every entry is listed in docs/copy-changes-2026-10-26.md. */
export const compactRewrites: Record<string, string> = {
  "381A07B3": "Подобрать автоматически",
  // Notion «Копирайтинг», редакция 01.12.
  "439C34AA": scenarioParagraph("439C34AA").replace(/^Дзынь! /u, ""),
  // Notion «Копирайтинг», 19.12: fruit replaces the knitted gift.
  "16DAA849": "Лукошко было нечем крепить, и ягоды разлетелись по кузову. Теперь здесь придется прибираться, а (персонажу) достанется меньше лакомства.",
  "0366EE7A": "Лукошко надежно закрепили на ящике с посудой и дополнительно защитили его от повреждений. Правда, сверху уже ничего не поставить — фура поехала полупустой.",
  "5763185A": "Лукошко разместили компактно и закрепили, а вы сэкономили пространство для других грузов. Правда, грузчику было непросто добраться до нужного места и не помять ягоды.",
  "576D051B": "Здесь можно было бы разместить три ящика для общежития, а повезут три килограмма ягод. К тому же грузчику пришлось пробираться с ними в самую глубь кузова.",
  "1902BCFF": `${compactIntro}\n\nСистема Compact выбрала место 3. Лукошко закрепили — ягоды доедут до склада в целости и сохранности.`,
  "41C1FFD6": "Фотоаппарат закрепили, и он доехал до склада целым. Но всю дорогу водитель переживал за коробки с посудой, а место под крышей осталось пустым.",
  "4A2E0642": "Фотоаппарат закрепили в нише над коробками, и он доехал целым, к тому же осталось место для других грузов. Правда, чтобы дотянуться до ниши, грузчику пришлось потрудиться.",
  "56E43720": "Фотоаппарат прочно закрепили, и он доехал целым. Вот только при разгрузке до него пришлось долго добираться, а большое место у стенки пустовало.",
  "638A81E0": `${compactIntro}\n\nСистема Compact выбрала место 3: фотоаппарат закрепили, и он доедет до склада в целости и сохранности.`,
  "1A23B1CD": "Лодку разместили поверх ящиков с гирями, из-за чего нагрузка на заднюю ось оказалась слишком большой. Фура сломалась, и пришлось искать другого перевозчика. В результате лодка добралась до склада гораздо позже срока.",
  "5570254C": "Лодка не поместилась в выбранную вами нишу. Там слишком мало места. Ее выгрузили и поставили по-другому, но на это ушло время и силы.",
  "6083A47F": "Лодку закрепили вертикально у передней стенки, а подушки защитили соседние грузы. Правда, сначала пришлось вынуть часть уже загруженных вещей, чтобы потом вернуть их обратно.",
  "0982F968": `${compactIntro}\n\nСистема Compact предложила место 4: лодку закрепили вертикально, а подушки защитили соседние хрупкие предметы. Правда, ради этого пришлось переставить часть груза.`,
};
const text = (id: string, role?: "structure") => compactRewrites[id] ?? scenarioParagraph(id, role);

export const compactScene: SceneDefinition = {
  id: "compact",
  number: 2,
  title: scenarioParagraph("1599ECBA", "structure").replace("Сцена 2. ", ""),
  product: scenarioParagraph("4D1B5677", "structure").replace("Целевой продукт: ", ""),
  intro: ({ parcel }) => [
    berryCopy(parcel, `Итак, вы нашли перевозчика. Время разместить ${parcel === "socks" ? "лукошко с ягодами" : parcelNames[parcel].accusative} в кузове. В фуру уже загружены товары для нового общежития вахтовиков.`),
    berryCopy(parcel, "Выберите лучшее из оставшихся мест."),
  ],
  options: ({ parcel, recipient }) =>
    outcomes[parcel].map(
      ([paragraphs, scores, [energy, empathy, efficiency]], index) => ({
        id: index === 4 ? "auto" : `place-${index + 1}`,
        label: text(labels[index], "structure"),
        accessibleDescription: accessibleDescriptions[index],
        result: paragraphs.flatMap((id) =>
          berryCopy(parcel, text(id)
            .replace("(персонаж)", recipientNames[recipient].nominative)
            .replace("(персонажу)", recipientNames[recipient].dative),
          ).split("\n\n"),
        ),
        score: { energy, empathy, efficiency },
        sourceIds: [labels[index], ...paragraphs, ...scores],
      }),
    ),
  Art: CompactArt,
};
