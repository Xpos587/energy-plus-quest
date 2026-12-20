import { compactResultArtwork } from "./resultArtwork";
import { imageAsset } from "../../game/imageAssets";
import type { ParcelId } from "../../game/types";

const assets: Record<ParcelId, Record<string, readonly [string, string]>> = {
  socks: {
    "place-1": [
      "socks-scatter",
      "Лукошко опрокинулось, часть ягод рассыпалась по кузову",
    ],
    "place-2": ["socks-dishes", "Лукошко закреплено на ящике с посудой"],
    "place-3": ["socks-niche", "Лукошко со сложенной ручкой закреплено в нише над коробками"],
    "place-4": [
      "socks-space",
      "Над лукошком у кабины осталось много свободного места",
    ],
    auto: ["socks-niche", "Лукошко со сложенной ручкой закреплено в нише над коробками"],
  },
  camera: {
    "place-1": ["camera-dishes-broken", "Упавший фотоаппарат повредил тарелку"],
    "place-2": [
      "camera-dishes",
      "Фотоаппарат закреплен над посудой, сверху осталось свободное место",
    ],
    "place-3": [
      "camera-unload-three",
      "Три коробки временно убраны для доступа к закрепленному фотоаппарату",
    ],
    "place-4": [
      "camera-space",
      "Закрепленный фотоаппарат оставляет большую часть места пустой",
    ],
    auto: ["camera-niche", "Фотоаппарат безопасно закреплен в небольшой нише"],
  },
  boat: {
    "place-1": [
      "boat-axle",
      "Тяжелая лодка над ящиками перегрузила заднюю ось",
    ],
    "place-2": ["boat-dishes", "Тяжелая лодка раздавила посуду"],
    "place-3": [
      "boat-no-fit",
      "Лодка больше доступной ниши и не помещается в ней",
    ],
    "place-4": [
      "boat-reload",
      "Для вертикального размещения лодки пришлось выгрузить остальные грузы",
    ],
    auto: [
      "boat-upright",
      "Лодка закреплена вертикально рядом с упакованными подушками",
    ],
  },
};

export function compactArtwork(parcel: ParcelId, selectedId: string) {
  const entry = assets[parcel][selectedId];
  if (!entry) return undefined;
  const src = parcel === "socks"
    ? compactResultArtwork[`${parcel}:${selectedId}`]
    : imageAsset(`compact-art/outcomes/${entry[0]}.png`);
  return { src, alt: entry[1] };
}
