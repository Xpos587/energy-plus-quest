import { resetBriefingReadingState } from "../components/briefingReadingState";
import { compactScene } from "./compact";
import { inventoryScene } from "./inventory";
import { craneScene } from "./crane";
import { lastmileScene } from "./lastmile";
import type { SceneContext, SceneId } from "./types";

export const remainingScenes = [
  compactScene,
  inventoryScene,
  craneScene,
  lastmileScene,
];
export function briefingParagraphs(scene: SceneId, intro: string[]) {
  if (scene === "compact") return intro.slice(0, -1);
  // The crane and last-mile stories are rendered by CraneDecisionContext on the choice screen.
  if (scene === "crane" || scene === "lastmile") return [];
  // Egor 25.11: the warehouse intro shares the choice screen; its last sentence is the question itself.
  if (scene === "inventory") return intro.map((text) => text.replace(/\s*Давайте решим, где его разместить\.$/, ""));
  return intro;
}

/** Explicit forward navigation starts the target condition; reloads retain their reading state. */
export function restartSceneCondition(
  id: SceneId,
  context: SceneContext,
  scope: string | undefined,
) {
  const scene = remainingScenes.find((scene) => scene.id === id);
  if (!scene) return;
  resetBriefingReadingState(
    scope,
    scene.title.replace(/^Сцена \d+\.\s*/, ""),
    briefingParagraphs(id, scene.intro(context)),
  );
}
