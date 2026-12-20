import { recipientNames } from "../scenes/names";
import { berryCopy } from "./berryCopy";
import { parcels } from "./content";

export function interpolateOutcome(
  body: string,
  recipient?: string,
  parcelAccusative?: string,
) {
  const gift = parcels.find(parcel => parcel.accusativeTitle === parcelAccusative);
  const result = body
    .replaceAll("(подарок)", "подарок")
    .replaceAll("{recipientDative}", Object.values(recipientNames).find(name => name.nominative === recipient)?.dative ?? "получателю")
    .replaceAll("{recipient}", recipient ?? "получатель")
    .replaceAll("{parcel}", parcelAccusative ?? "подарок")
    .replaceAll(
      "{parcelGenitive}",
      gift?.genitiveTitle ?? "подарка",
    );
  return gift ? berryCopy(gift.id, result) : result;
}
