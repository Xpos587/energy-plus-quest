import type { ParcelId } from "../game/types";
import type { SceneId } from "./types";
import { lastmileHeadings } from "./lastmile/LastmileFacts";

/** Result headings (R18 draft for Teo): what happened, taken from the result text; no score verdict. */
const resultHeadings: Partial<Record<SceneId, Record<string, string>>> = {
  inventory: {
    entrance: "Слишком далеко",
    alphabet: "Сложно скомплектовать!",
    keeper: "Место знал один кладовщик",
    wms: "Прямо у зоны отгрузки!",
  },
  crane: {
    remote: "Кран из офиса, без подъёма",
    rush: "Еле успел — большая удача",
    wait: "Баржа ушла без подарка",
    petr: "Пётр выручил, расписание сбилось",
  },
  lastmile: lastmileHeadings,
};
/** Scene 1 result headings (R19, call 05.11): what happened to the parcel, no verdict. */
export const carrierHeadings: Record<string, string> = {
  old: "Внимание, поломка!",
  old4: "Внимание, поломка!",
  near: "Близко — не значит быстро",
  crew: "Два водителя лучше одного!",
  express: "Платформа выбрала — на неделю раньше",
};
// The truck outcome depends on the parcel.
const compactHeadings: Record<ParcelId, Record<string, string>> = {
  socks: {
    "place-1": "Веселый полет",
    "place-2": "Носки заняли слишком много места",
    "place-3": "Оптимальная загрузка",
    "place-4": "Недогруз!",
    auto: "Быстро и компактно!",
  },
  camera: {
    "place-1": "Дзынь!",
    "place-2": "Место над фотоаппаратом пустует",
    "place-3": "Компактно, но труднодоступно",
    "place-4": "А могли отвезти больше",
    auto: "Вы сэкономили место",
  },
  boat: {
    "place-1": "Не рассчитали нагрузку",
    "place-2": "Лодка разбила посуду",
    "place-3": "Лодка не поместилась в нишу",
    "place-4": "Лодку закрепили стоя",
    auto: "Вы сэкономили время",
  },
};
export const resultHeading = (scene: SceneId, id: string, parcel: ParcelId = "socks") =>
  (scene === "compact" ? compactHeadings[parcel] : resultHeadings[scene])?.[id];
