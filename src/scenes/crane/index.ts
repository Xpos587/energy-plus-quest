import { parcelNames } from "../names";
import { scenarioParagraph as source } from "../../game/scenarioDocument";
import type { SceneContext, SceneDefinition } from "../types";
import { CraneArt } from "./CraneArt";

export const craneIntroSourceIds = ["53B56B9E", "62451EC9", "6F7BE91B", "4C1A9E27"] as const;
const choices = [
  {
    id: "rush",
    label: "0023E31A",
    result: ["27629778"],
    scoreId: "639F545D",
    score: { energy: -4, empathy: -3, efficiency: 3 },
  },
  {
    id: "petr",
    label: "0C6EC2FC",
    result: ["42344E38"],
    scoreId: "2B2A52A6",
    score: { energy: -2, empathy: 4, efficiency: -3 },
  },
  {
    id: "remote",
    label: "5EDD1701",
    result: ["77362BA7", "5A05E1F5", "44E790DE"],
    scoreId: "47D92404",
    score: { energy: 4, empathy: 4, efficiency: 5 },
  },
] as const;

export function craneOptions(context: SceneContext) {
  const gift = parcelNames[context.parcel];
  return choices.map((choice) => ({
    id: choice.id,
    label: source(choice.label),
    result: choice.result.map((id) => (id === "77362BA7"
      ? "Оказывается, так тоже можно — Ивану не пришлось подниматься на кран."
      : source(id)).replaceAll("(подарок)", gift.accusative)),
    score: { ...choice.score },
    sourceIds: [choice.label, ...choice.result, choice.scoreId],
  }));
}

export const craneScene: SceneDefinition = {
  id: "crane",
  number: 4,
  title: source("726CB289", "structure").replace("Сцена 4. ", ""),
  product: source("4F0A1B91", "structure").replace("Целевой продукт: ", ""),
  intro: () => craneIntroSourceIds.map((id, index) => index === 0
    ? "Ваш подарок уже на причале — его вместе с другими грузами привезли со склада в порт на беспилотном тягаче."
    : source(id)),
  options: craneOptions,
  Art: CraneArt,
};
