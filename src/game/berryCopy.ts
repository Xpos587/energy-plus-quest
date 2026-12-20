import type { ParcelId } from "./types";

// The legacy parcel key is part of saved journeys. Keep the new typography
// scoped to this route and apply it after substituting names, before pagination.
export const basketTitle = "Лукошко с ягодами";
export function berryCopy(parcel: ParcelId, text: string) {
  if (parcel !== "socks") return text;
  return text
    // Keep shelf designations and short closing phrases together, too.
    .replace(/(стеллаж) («Я»)/gu, "$1\u00a0$2")
    .replace(/(Так) (что)/gu, "$1\u00a0$2")
    .replace(/(\S+) (\S+[.!?])(?=\n|$)/gu, "$1\u00a0$2")
    .replace(/(?<!\S)(а|в|во|и|из|к|ко|на|не|ни|но|о|об|от|по|под|с|со|у|за|до|для|над|при|без|или|что|как|вы|он|она|ее|его|их|ему|три|где|это) (?=\S)/giu, "$1\u00a0")
    .replace(/ (бы|же|ли|—|[0-9]+)(?=\s|[.,:!?]|$)/gu, "\u00a0$1");
}
