import { imageAsset } from "../game/imageAssets";
import type { ParcelId, RecipientId } from "../game/types";

// Keep complete runtime paths discoverable by the static release packager.
const artwork: Record<RecipientId, Record<ParcelId, string>> = {
  alva: {
    socks: "scene-art/berries-v1/alva.webp",
    boat: "scene-art/resolution-v2/alva-boat.webp",
    camera: "scene-art/resolution-v2/alva-camera.webp",
  },
  khor: {
    socks: "scene-art/berries-v1/khor.webp",
    boat: "scene-art/resolution-v2/khor-boat.webp",
    camera: "scene-art/resolution-v2/khor-camera.webp",
  },
  arseniy: {
    socks: "scene-art/berries-v1/arseniy.webp",
    boat: "scene-art/resolution-v2/arseniy-boat.webp",
    camera: "scene-art/resolution-v2/arseniy-camera.webp",
  },
};

const descriptions: Record<RecipientId, Record<ParcelId, string>> = {
  alva: {
    socks:
      "Майма держит лукошко с ягодами. Позади — чумы и ее семья.",
    boat: "Майма плывет на подаренной лодке. На берегу — чумы и ее семья.",
    camera: "Фотооткрытка Маймы с семьей, снятая на доставленный фотоаппарат.",
  },
  khor: {
    socks: "Хабт пробует бруснику из лукошка в заснеженной тундре.",
    boat: "Хабт плывет на подаренной лодке, другие олени стоят на берегу.",
    camera:
      "Фотооткрытка Хабта на фоне тундры и стада, снятая на доставленный фотоаппарат.",
  },
  arseniy: {
    socks: "Арсений держит лукошко с ягодами. Позади — общежитие и коллеги.",
    boat: "Арсений плывет на подаренной лодке рядом с общежитием.",
    camera:
      "Фотооткрытка Арсения с коллегами у общежития, снятая на доставленный фотоаппарат.",
  },
};

export function resolutionArtwork(recipient: RecipientId, parcel: ParcelId) {
  return {
    src: imageAsset(artwork[recipient][parcel]),
    alt: descriptions[recipient][parcel],
  };
}
