import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArtworkLoading } from "../../components/ArtworkLoading";
import { ImageSources } from "../../components/ImageSources";
import type { ArtworkStatus } from "../../components/useArtworkLoading";
import { imageAsset } from "../../game/imageAssets";
import { choiceLabel } from "../choiceLabel";
import type { SceneArtProps } from "../types";
import { craneArtwork, craneCaptions, craneWalkCycle, craneWorld, type CraneFormat, type CraneSheet } from "./artwork";
import { craneBeat, craneDeckDelta, craneDuration, craneRest } from "./consequence";
import { craneScene } from "./index";
import { fitTapTargets } from "./tapTargets";
import styles from "./CraneArt.module.css";

/** Owner 22.11: one composition (the desktop drawing) on every screen, no per-shape redraws and no zoom-in;
 * the camera only scales it to cover the stage and keeps the quay story strip in frame. */
const craneFormats: readonly CraneFormat[] = ["desk"];
/** plate-tall.webp (design/outpaint-2511/quay.py) adds this share of the plate height above and below it. */
const plateBand = 0.25;

export function camera(stage: { width: number; height: number }) {
  const fit = (format: CraneFormat) => {
    const { width, height, focus, focusPad } = craneArtwork[format];
    // Always cover: an empty band of sky colour reads as a broken picture. Owner 25.11: the plate has generated grass
    // above and water below (plateTall), so stages up to square show the whole quay width instead of cropping it.
    const scale = Math.max(stage.width / width, stage.height / (height * (1 + 2 * plateBand)));
    // How much of the story itself (focus minus its air) falls outside the screen.
    const lost = Math.max(0, (focus.width - 2 * focusPad) * scale - stage.width) / stage.width
      + Math.max(0, (focus.height - 2 * focusPad) * scale - stage.height) / stage.height;
    // Among drawings that keep the story, the one composed for the closest screen shape.
    const mismatch = Math.abs(Math.log(width / height / (stage.width / Math.max(1, stage.height))));
    return { format, scale, lost, mismatch };
  };
  const { format, scale } = craneFormats
    .map(fit)
    .reduce((best, next) => (next.lost < best.lost - 1e-3 || (Math.abs(next.lost - best.lost) <= 1e-3 && next.mismatch < best.mismatch) ? next : best));
  const { width, height, focus, targets, sprites, affine } = craneArtwork[format];
  // The three actors are the choice: when the story strip is wider than the screen (near-square stages), the pan still
  // keeps every actor in, else centring the strip cut Ivan off at its far left. The gift's landing spot on the deck is
  // the result: kept in both phases so choice and result share one camera.
  const [[ax, ay, az], [bx, by, bz]] = affine;
  const [dx, dy, dz] = craneDeckDelta;
  const deckGift = { x: sprites.gift.x + ax * dx + ay * dy + az * dz, y: sprites.gift.y + bx * dx + by * dy + bz * dz, w: sprites.gift.w, h: sprites.gift.h };
  const actors = [...Object.values(targets), deckGift];
  const span = (from: (r: (typeof actors)[number]) => number, size: (r: (typeof actors)[number]) => number) =>
    [Math.min(...actors.map(from)), Math.max(...actors.map((r) => from(r) + size(r)))] as const;
  const place = (stageSize: number, size: number, start: number, length: number, [keepFrom, keepTo]: readonly [number, number]) => {
    if (size * scale <= stageSize) return (stageSize - size * scale) / 2;
    const cover = (offset: number) => Math.max(stageSize - size * scale, Math.min(0, offset));
    const offset = cover(stageSize / 2 - (start + length / 2) * scale);
    // Keeping the actors never uncovers the stage (owner 22.11: a 180 px sky band at the left on 1950×1220).
    // The actors stay in while offset ∈ [−keepFrom·scale, stage − keepTo·scale]; the old max/min order pinned them to the right edge.
    // Wider than the screen: centre the actors themselves, so both ends lose the same sliver.
    if ((keepTo - keepFrom) * scale > stageSize) return cover(stageSize / 2 - ((keepFrom + keepTo) / 2) * scale);
    return cover(Math.max(-keepFrom * scale, Math.min(stageSize - keepTo * scale, offset)));
  };
  const band = height * plateBand;
  const [keepTop, keepBottom] = span((r) => r.y, (r) => r.h);
  return {
    format,
    width: width * scale,
    height: height * scale,
    left: place(stage.width, width, focus.x, focus.width, span((r) => r.x, (r) => r.w)),
    top: place(stage.height, height + 2 * band, focus.y + band, focus.height, [keepTop + band, keepBottom + band]) + band * scale,
  };
}

/** Runs the quay consequence of a confirmed way, then reports back; reduced motion skips it. */
function useConsequence(playing: string | undefined, onPlayed: (() => void) | undefined) {
  const [ms, setMs] = useState(0);
  const done = useRef(onPlayed);
  done.current = onPlayed;
  useEffect(() => {
    setMs(0);
    if (!playing) return;
    const still = typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = craneDuration(playing);
    if (still || !total) {
      done.current?.();
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      setMs(elapsed);
      if (elapsed >= total + 250) done.current?.();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  return playing ? craneBeat(playing, ms) : craneRest;
}

const sub = (a: readonly number[], b: readonly number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]] as const;

/** A quay walk with its kinks rounded off (r metres on the ground); a projected quadratic stays a quadratic. */
function roundedRoute(route: readonly (readonly number[])[], project: (p: readonly number[]) => readonly number[], r = 1.5) {
  const at = (p: readonly number[]) => project(p).map((v) => v.toFixed(1)).join(" ");
  const toward = (c: readonly number[], e: readonly number[]) => {
    const leg = Math.hypot(e[0] - c[0], e[1] - c[1]);
    const t = Math.min(r, leg / 2) / leg;
    return [c[0] + (e[0] - c[0]) * t, c[1] + (e[1] - c[1]) * t, c[2]];
  };
  const corners = route.slice(1, -1).map((c, i) => ` L${at(toward(c, route[i]))} Q${at(c)} ${at(toward(c, route[i + 2]))}`);
  return `M${at(route[0])}${corners.join("")} L${at(route[route.length - 1])}`;
}

/** Decode the very nodes that will paint, including hidden atlas frames. The plane can stay visible
 * while a selected branch prepares; the animation clock never runs against an incomplete layer. */
function useDecodedLayers(stage: RefObject<HTMLElement | null>, key: string, motion: boolean) {
  const [readiness, setReadiness] = useState<{ key: string; status: ArtworkStatus }>();
  useLayoutEffect(() => {
    let live = true;
    setReadiness({ key, status: "loading" });
    const settled = (image: HTMLImageElement): Promise<unknown> => {
      const candidate = image.currentSrc;
      return image.decode().catch((error) => {
        // <picture> may switch candidate while decoding. Only a resolved decode counts as ready.
        if (image.complete) return image.naturalWidth && image.currentSrc !== candidate ? settled(image) : Promise.reject(error);
        return new Promise((resolve, reject) => {
          image.addEventListener("load", () => resolve(settled(image)), { once: true });
          image.addEventListener("error", reject, { once: true });
        });
      });
    };
    const status = (status: ArtworkStatus) => { if (live) setReadiness({ key, status }); };
    const images = stage.current!.querySelectorAll<HTMLImageElement>(motion ? "img[data-motion]" : "img:not([data-motion])");
    Promise.all([...images].map(settled)).then(() => status("ready"), () => status("error"));
    return () => { live = false; };
  }, [stage, key, motion]);
  return readiness?.key === key ? readiness.status : "loading";
}

export function CraneArt({ context, selectedId, onSelect, showResult, playing, onPlayed, focusedId, onFocusChange }: SceneArtProps) {
  // The rail cards and the quay pins light the same actors.
  const [ownHover, setOwnHover] = useState<string>();
  const hovered = ownHover ?? focusedId;
  const setHovered = (id: string | undefined) => { setOwnHover(id); onFocusChange?.(id); };
  const stage = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const interactive = !showResult && !!onSelect && !playing;
  const view = camera(size);
  const art = craneArtwork[view.format];
  const plateTall = art.plate.replace(/plate\.webp$/, "plate-tall.webp");
  const [attempt, setAttempt] = useState(0);
  const [motionAttempt, setMotionAttempt] = useState(0);
  const source = (path: string, motion = false) => {
    const src = imageAsset(path);
    const count = motion ? motionAttempt : attempt;
    return count ? `${src}${src.includes("?") ? "&" : "?"}artwork-retry=${count}` : src;
  };
  const artworkKey = `${view.format}:${attempt}`;
  const branch = playing ?? selectedId;
  const baseStatus = useDecodedLayers(stage, artworkKey, false);
  const motionStatus = useDecodedLayers(stage, `${view.format}:${branch ?? ""}:${motionAttempt}`, true);
  const status = baseStatus !== "ready" ? baseStatus : (playing || showResult) ? motionStatus : "ready";
  const retry = baseStatus === "error" ? setAttempt : setMotionAttempt;
  const retryCount = baseStatus === "error" ? attempt : motionAttempt;
  // Retry only the failed group; a dropped atlas must not discard a complete painted quay.
  useEffect(() => { if (status === "error" && !retryCount) retry(1); }, [status, retryCount, retry]);
  const running = status === "ready" ? playing : undefined;
  const played = useConsequence(running, onPlayed);
  const beat = !playing && showResult && selectedId && status === "ready" ? craneBeat(selectedId, Infinity) : played;
  const options = craneScene.options(context);
  const litId = playing ?? (interactive ? (hovered ?? selectedId) : undefined);
  // Pointing at an actor lights its outline (scene 5 pattern, nothing is dimmed); untried actors breathe.
  const pointed = interactive ? (hovered ?? selectedId) : undefined;
  const [seen, setSeen] = useState<string[]>([]);
  useEffect(() => { if (selectedId) setSeen((s) => (s.includes(selectedId) ? s : [...s, selectedId])); }, [selectedId]);
  const lit = new Set<string>(litId ? art.actors[litId] ?? [] : []);
  const pct = (x: number, y: number) => ({ left: `${(x / art.width) * 100}%`, top: `${(y / art.height) * 100}%` });
  const box = (r: { x: number; y: number; w: number; h: number }) => ({
    ...pct(r.x, r.y), width: `${(r.w / art.width) * 100}%`, height: `${(r.h / art.height) * 100}%`,
  });
  // R19 round 2: on a 320px phone the ladder and the empty cab were 22px boxes that touched.
  // Same places on the picture, but each target is at least 44px and keeps 8px clear of its neighbour.
  const hotspot = new Map(options.map((option) => {
    const rect = art.targets[option.id];
    // Plane coordinates: the hotspot box sits inside the plane, which is drawn 1:1 to the picture.
    const x = (rect.x / art.width) * view.width;
    const y = (rect.y / art.height) * view.height;
    return [option.id, { x, y, w: (rect.w / art.width) * view.width, h: (rect.h / art.height) * view.height }];
  }));
  // Only the part of the plane the stage shows is usable for a finger.
  const frame = { x: -view.left, y: -view.top, w: size.width, h: size.height };
  // A cropped phone frame can cut an actor out; its pin would be clamped onto empty quay, so it hides instead.
  const ids = options.map((option) => option.id).filter((id) => {
    const r = hotspot.get(id)!;
    return !size.width || (r.x + r.w > frame.x && r.x < frame.x + frame.w && r.y + r.h > frame.y && r.y < frame.y + frame.h);
  });
  const fitted = new Map(fitTapTargets(ids.map((id) => hotspot.get(id)!), size, { frame }).map((rect, i) => [ids[i], rect]));
  const office = fitted.get("remote");
  if (office) {
    // On narrow phones the 44 px minimum reaches Ivan's head. Grow over the roof, not the porch.
    const ivanTop = (art.sprites.ivan.y / art.height) * view.height;
    office.y = Math.max(frame.y, Math.min(office.y, Math.floor(ivanTop - office.h)));
  }
  const hotspotStyle = (id: string): CSSProperties => {
    const rect = fitted.get(id);
    if (!rect) return {};
    // The pin stands over its box; tell it how much stage it has on each side so it never leaves the screen.
    const centre = rect.x + view.left + rect.w / 2;
    return {
      left: rect.x, top: rect.y, width: rect.w, height: rect.h,
      ["--room-left" as string]: `${centre}px`, ["--room-right" as string]: `${size.width - centre}px`,
      ["--chip-shift" as string]: `${shift.get(id) ?? 0}px`,
    };
  };
  // A pin that would stick out of the top of the stage hangs under its box instead (chip 34 px + pointer 7 px).
  // Where two chips above their actors would collide (Petr stands by the ladder), the smaller actor's chip hangs below.
  const narrow = size.width <= 560;
  // Phones lift the chip higher (CraneArt.module.css --pin-lift) so it clears the cab and the people.
  const pinLift = narrow ? 18 : 7;
  const below = new Set(ids.filter((id) => (fitted.get(id)?.y ?? 0) + view.top < 45 + pinLift));
  // Phones: the «Нажмите на номер» chip (CarrierTapHint: top 12 px, ~44 px tall, centred, ≤ ~236 px wide) covered pin 1.
  // A chip in that band slides sideways out of it (its pointer stays on the actor), else hangs under its box.
  const hint = narrow ? { bottom: 62, half: 120 } : undefined;
  const shift = new Map<string, number>();
  if (hint) for (const id of ids) {
    const rect = fitted.get(id);
    if (!rect || below.has(id) || id === "remote" || rect.y + view.top - pinLift - 30 >= hint.bottom) continue;
    const w = 30, x = Math.max(6, Math.min(size.width - 6 - w, rect.x + view.left + rect.w / 2 - w / 2));
    const [l, r] = [size.width / 2 - hint.half, size.width / 2 + hint.half];
    if (x + w <= l || x >= r) continue;
    if (r + w <= size.width - 6) shift.set(id, r - x);
    else if (l - w >= 6) shift.set(id, l - w - x);
    else below.add(id);
  }
  // The number badge is square (call 21.11: numbers only, as on the warehouse map).
  const chipBox = (id: string) => {
    const rect = fitted.get(id)!;
    const h = narrow ? 30 : 34;
    const w = h;
    const y = below.has(id) ? rect.y + rect.h + 7 : rect.y - pinLift - h;
    // The same edge clamp as .pinChip's translate (6 px from the stage sides), so a chip pushed in from the edge still counts its neighbours.
    const x = Math.max(6, Math.min(size.width - 6 - w, rect.x + view.left + rect.w / 2 - w / 2)) - view.left + (below.has(id) ? 0 : shift.get(id) ?? 0);
    return { x, y, w, h };
  };
  for (const [i, a] of ids.entries())
    for (const b of ids.slice(i + 1)) {
      if (!fitted.has(a) || !fitted.has(b)) continue;
      const [p, q] = [chipBox(a), chipBox(b)];
      if (p.x < q.x + q.w + 4 && q.x < p.x + p.w + 4 && p.y < q.y + q.h + 4 && q.y < p.y + p.h + 4)
        below.add(fitted.get(a)!.h < fitted.get(b)!.h ? a : b);
    }
  const pinBelow = (id: string) => below.has(id);
  // Pulsing hint rings (Grisha 09.11): one ring size for every actor, and the ring sits on the box the
  // finger actually hits — the fitted tap target, not a separate guess at where the actor is.
  const toArt = view.width ? art.width / view.width : 0;
  const artBox = (id: string) => {
    const rect = fitted.get(id);
    return (rect && toArt ? { x: rect.x * toArt, y: rect.y * toArt, w: rect.w * toArt, h: rect.h * toArt } : art.targets[id]);
  };
  // Half the largest side: the ring encloses the whole cab box, not just its middle (owner 22.11).
  const ringSize = Math.max(0, ...ids.map((id) => Math.max(artBox(id).w, artBox(id).h))) * 0.5;
  const ringAt = (id: string) => {
    const rect = artBox(id);
    return ringSize ? { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2, r: ringSize } : undefined;
  };
  // A world move is a pure screen shift for the orthographic quay camera.
  const move = (r: { w: number; h: number }, delta: readonly number[]): CSSProperties => {
    const [[ax, ay, az], [bx, by, bz]] = art.affine;
    const dx = ax * delta[0] + ay * delta[1] + az * delta[2];
    const dy = bx * delta[0] + by * delta[1] + bz * delta[2];
    return { transform: `translate(${(dx / r.w) * 100}%, ${(dy / r.h) * 100}%)` };
  };
  const hookAt = beat.hook ? sub(beat.hook, [craneWorld.gift[0], craneWorld.gift[1], craneWorld.hookAttach]) : undefined;
  const [tipX, tipY] = art.project(craneWorld.tips[beat.frame]);
  const [hookX, hookY] = beat.hook ? art.project(beat.hook) : [0, 0];
  const s = art.sprites;
  /** One frame of a grid image, shown through its clipping box. */
  const frameStyle = (grid: { cols: number; rows: number }, frame: number): CSSProperties => ({
    width: `${grid.cols * 100}%`, height: `${grid.rows * 100}%`,
    transform: `translate(${(-(frame % grid.cols) / grid.cols) * 100}%, ${(-Math.floor(frame / grid.cols) / grid.rows) * 100}%)`,
  });
  const sheetStyle = frameStyle(art.top, beat.frame);
  const anchor = art.anchors;
  // Overlay marks are drawn in drawing px; keep them readable when a big drawing is shrunk to a phone.
  const k = view.width ? Math.max(1, (0.8 * art.width) / view.width) : 1;
  const metre = Math.hypot(art.affine[0][0], art.affine[1][0]);
  const signalWidth = 0.35 * metre * k;
  // Rush / Petr: the walker slides along his route (by length), then climbs the barge crane ladder.
  // With step-cycle sheets he walks frame by frame; without, his standing sprite bobs a little.
  const walker = beat.walker && s[beat.walker];
  const who = branch === "petr" ? "Petr" : "Ivan";
  // Seated in the cab only when there is a drawing of him there; otherwise he waits at the cab door, never an empty cab.
  const cabSheet = s[`cab${who}`];
  const inCab = (beat.climb ?? 0) >= 1 && !!cabSheet;
  const walk = (() => {
    if (beat.walk === undefined || !walker) return undefined;
    const route = craneWorld.routes[beat.route ?? (beat.walker === "ivan" ? "rush" : "petr")];
    const legs = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
    const walked = beat.walk * legs.reduce((a, b) => a + b, 0);
    let d = walked;
    let i = 0;
    while (i < legs.length - 1 && d > legs[i]) d -= legs[i++];
    const t = legs[i] ? Math.min(1, d / legs[i]) : 1;
    const at = route[i].map((v, j) => v + (route[i + 1][j] - v) * t);
    const [x0, y0] = art.project(route[0]);
    const [x, y] = art.project(at);
    const [dx, dy] = [route[i + 1][0] - route[i][0], route[i + 1][1] - route[i][1]];
    const climbing = (beat.climb ?? 0) > 0;
    const sheet: CraneSheet | undefined = climbing
      ? s[`climb${who}`]
      // Along the quay East; off-axis legs (Ivan's porch exit, both final turns) Inland or Seaward.
      : s[`walk${who}${Math.abs(dy) <= 0.25 * Math.abs(dx) ? "East" : dy > 0 ? "Inland" : "Seaward"}`];
    const bob = beat.walk < 1 && !sheet ? -Math.abs(Math.sin(d * Math.PI / 0.8)) * 0.25 * metre : 0;
    // Up the rungs: from the ladder foot to its top, with a small rung-by-rung sway.
    const up = (beat.climb ?? 0) * (anchor.ladderFoot[1] - anchor.ladderTop[1]);
    const sway = climbing && !sheet ? Math.sin(beat.climb! * Math.PI * 8) * 0.15 * metre : 0;
    // A walk sheet is boxed at the route start, a climb sheet at the ladder foot.
    const [sx, sy] = climbing && sheet ? [0, -up] : [x - x0 + sway, y - y0 + bob - up];
    const r = sheet ?? walker;
    // Step phase tied to distance (one cycle per walkCycleMetres); a climb sheet swaps hands every rung (8 per ladder).
    const frame = sheet ? (climbing ? Math.floor(beat.climb! * 8) : Math.floor((walked / craneWalkCycle) * sheet.cols)) % (sheet.cols * sheet.rows) : 0;
    // One depth mask per segment: the lane, the final turn, the ladder (an object can be in front of one and behind another).
    const occluder: "climbOccluder" | "turnOccluderIvan" | "turnOccluderPetr" | "walkOccluder" | "walkOccluderPetr" =
      climbing ? "climbOccluder" : i === legs.length - 1 ? `turnOccluder${who}` : beat.walker === "ivan" ? "walkOccluder" : "walkOccluderPetr";
    return {
      sheet,
      frame,
      occluder,
      style: {
        transform: `translate(${(sx / r.w) * 100}%, ${(sy / r.h) * 100}%)`,
        visibility: inCab ? "hidden" : undefined,
        // Through the ПРУ door: he fades into the dark doorway over the last steps.
        opacity: beat.route === "office" ? Math.min(1, (1 - beat.walk) / 0.3) : undefined,
      } satisfies CSSProperties,
      // Over his head, as the office bubble sits over Ivan at the ПРУ.
      head: [r.x + r.w * 0.75 + sx, r.y - 2 + sy] as const,
    };
  })();
  const emoteAt = beat.emote && (beat.emote.at === "cab" && !inCab && walk ? walk.head : art.emote[beat.emote.at]);
  // Only while choosing: after confirming, the crane loading tells the story.
  const routeId = !playing && (litId === "rush" || litId === "petr") ? litId : undefined;
  const routePath = routeId && roundedRoute(craneWorld.routes[routeId], art.project);
  // Remote: a radio signal arcs from the ПРУ roof over both cranes to the barge crane's cab.
  const showSignal = litId === "remote" && (!playing || beat.signal);
  const [sx, sy] = [anchor.pru[0], anchor.pru[1] - 2 * metre];
  const [ex, ey] = [anchor.nearCabin[0], anchor.nearCabin[1] - 2.4 * metre];
  const lift = 34 * Math.abs(art.affine[1][2]);
  const signalPath = `M${sx} ${sy} Q${(sx + ex) / 2} ${Math.min(sy, ey) - lift} ${ex} ${ey}`;
  const quayWalk = branch === "rush" || branch === "petr";
  const stepNames = branch === "remote" ? ["walkIvanInland"] as const : quayWalk
    ? [...(who === "Ivan" ? ["walkIvanInland"] as const : []), `walk${who}East`, `walk${who}Seaward`, `climb${who}`] as const : [];
  const masks = branch === "remote" ? ["turnOccluderIvan"] as const : quayWalk
    ? [who === "Ivan" ? "walkOccluder" : "walkOccluderPetr", `turnOccluder${who}`, "climbOccluder"] as const : [];
  const sprite = (name: keyof typeof s, extra?: { style?: CSSProperties; lit?: boolean; className?: string; visible?: boolean; motion?: boolean }) => (
    <img
      key={name}
      data-motion={extra?.motion || undefined}
      hidden={extra?.visible === false}
      className={[styles.layer, extra?.className].filter(Boolean).join(" ")}
      src={source(s[name]!.src, extra?.motion)}
      alt=""
      draggable={false}
      decoding="sync"
      data-layer={extra?.visible === false ? undefined : name}
      data-lit={extra?.lit || undefined}
      data-busy={(playing && beat.busy === name) || undefined}
      style={{ ...box(s[name]!), ...extra?.style }}
    />
  );

  return (
    <figure
      ref={stage}
      className={styles.stage}
      data-world-scene="crane"
      data-artwork-ready={status === "ready"}
      data-barge-art={view.format}
      data-selected={playing ?? selectedId}
      data-playing={running}
      data-crane-result={(showResult && !playing && selectedId) || undefined}
      data-cast={playing ? "" : undefined}
      data-zoomed={(interactive && !!selectedId) || undefined}
      aria-label={craneScene.title}
    >
      <div className={styles.plane} style={{ width: view.width, height: view.height, left: view.left, top: view.top, visibility: baseStatus === "ready" ? "visible" : "hidden" }}>
        <picture style={{ position: "absolute", left: 0, top: `${-plateBand * 100}%`, height: `${(1 + 2 * plateBand) * 100}%` }}>
          <ImageSources src={source(plateTall)} />
          <img
            className={styles.image}
            src={source(plateTall)}
            width={art.width}
            height={art.height * (1 + 2 * plateBand)}
            decoding="sync"
            draggable={false}
            alt="Причал на Оби: Иван у офиса ПРУ слева, ближний кран, подарок на тележке, а далеко справа у баржи с трубами — портальный кран с пустой кабиной и лестницей. Пётр стоит у своего крана, под стрелой — его ящики и маленькая баржа."
          />
        </picture>
        {routePath && (
          <svg className={styles.overlay} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden="true">
            <g className={styles.route} data-walk={routeId}>
              <path d={routePath} />
              <path data-barge-route={routeId} d={routePath} />
            </g>
          </svg>
        )}
        {/* Everything standing on the quay, over the routes: the walks pass behind cranes, crates and trees. */}
        <img className={styles.layer} src={source(art.occluder)} alt="" draggable={false} decoding="sync" data-layer="occluder" style={box({ x: 0, y: 0, w: art.width, h: art.height })} />
        {branch && who === "Ivan" && sprite("porch", { motion: true, visible: beat.office === "empty" })}
        {s.post && sprite("post")}
        {sprite("ivan", { lit: lit.has("ivan"), visible: beat.office !== "empty" || (!!walk && beat.walker === "ivan" && !walk.sheet), style: beat.walker === "ivan" && !walk?.sheet ? walk?.style : undefined })}
        {sprite("far", { lit: lit.has("far"), visible: beat.walker !== "far" || !walk?.sheet, style: beat.walker === "far" && !walk?.sheet ? walk?.style : undefined })}
        {/* Keep each decoded sheet in its own slot; a network-delayed src swap must never paint into a new frame box. */}
        {stepNames.map(name => {
          const sheet = s[name];
          if (!sheet) return null;
          const active = walk?.sheet === sheet && !inCab;
          return <div key={name} hidden={!active} className={styles.layer} style={{ ...box(sheet), ...(active ? walk.style : {}) }}
            data-layer={active ? beat.walker : undefined} data-walking={active ? "walking" : undefined}>
            <img className={styles.sheet} data-motion src={source(sheet.src, true)} alt="" draggable={false} decoding="sync" style={frameStyle(sheet, active ? walk.frame : 0)} />
          </div>;
        })}
        {masks.map(name => s[name] && sprite(name, { motion: true, visible: walk?.occluder === name && !inCab }))}
        {sprite("barge")}
        {sprite("gift", { visible: !beat.lifted, style: beat.onDeck ? move(s.gift, craneDeckDelta) : undefined })}
        <div className={styles.layer} style={box(art.top)} data-layer="top" data-lit={lit.has("near") || undefined}>
          <img
            className={styles.sheet}
            src={source(art.top.src)}
            alt=""
            draggable={false}
            decoding="sync"
            style={sheetStyle}
          />
        </div>
        {quayWalk && cabSheet && (
          <div hidden={!inCab} className={styles.layer} style={box(cabSheet)} data-layer={inCab ? `cab${who}` : undefined}>
            <img className={styles.sheet} data-motion src={source(cabSheet.src, true)} alt="" draggable={false} decoding="sync" style={frameStyle(cabSheet, beat.frame)} />
          </div>
        )}
        {beat.hook && (
          <svg className={styles.cable} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden="true">
            <line x1={tipX} y1={tipY} x2={hookX} y2={hookY} />
          </svg>
        )}
        {(showSignal || beat.emote || beat.later) && (
          <svg className={styles.overlay} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden="true">
            {showSignal && (
              // Call 21.11: a radio link, not a rope — broken dashes running from the ПРУ roof, Wi-Fi arcs at both ends.
              <g data-barge-signal>
                <path className={styles.signalCasing} d={signalPath} />
                <path className={styles.packets} d={signalPath} data-barge-packets />
                {[[sx, sy], [ex, ey]].flatMap(([x, y], end) => [0, 1, 2].map((i) => (
                  <path key={`${end}-${i}`} className={styles.wave} style={{ animationDelay: `${i * 0.5}s`, strokeWidth: signalWidth }}
                    d={`M${x - 3.6 * metre} ${y - metre} Q${x} ${y - 4.8 * metre} ${x + 3.6 * metre} ${y - metre}`} />
                )))}
              </g>
            )}
            {beat.later && (
              // Petr left his own cargo (crates on his small barge): it waits for the next run, as the result says.
              // Hangs under the crates (pointer tip on petrCargo), so the chip sits over the pontoon and water, off the quay edge.
              <g className={styles.emote} data-barge-later transform={`translate(${anchor.petrCargo[0]} ${anchor.petrCargo[1]}) scale(${k})`}>
                <path className={styles.tag} d="M-8 9 L0 0 L8 9" />
                <rect className={styles.tag} x="-96" y="8" width="192" height="32" rx="16" />
                <path d="M-7 10 H7" stroke="#fff" strokeWidth="3" />
                <circle className={styles.dial} cx="-76" cy="24" r="10" style={{ strokeWidth: 2.5 }} />
                <path className={styles.hand} d="M-76 18 V24 H-71" style={{ strokeWidth: 2.5, fill: "none" }} />
                <text className={styles.tagText} x="10" y="30">Груз Петра ждёт</text>
              </g>
            )}
            {beat.emote && emoteAt && (
              // The bubble tail tip (-4, 16) lands on the anchor over the head.
              <g transform={`translate(${emoteAt[0] + 4 * k} ${emoteAt[1] - 16 * k}) scale(${k})`}>
                <g className={styles.emote} data-barge-emote={beat.emote.kind} data-barge-emote-at={beat.emote.at}>
                  <path className={styles.bubble} d="M-22 -40 h44 a10 10 0 0 1 10 10 v24 a10 10 0 0 1 -10 10 h-16 l-10 12 l-2 -12 h-16 a10 10 0 0 1 -10 -10 v-24 a10 10 0 0 1 10 -10z" />
                  {beat.emote.kind === "question" ? (
                    <text className={styles.mark} y="-10">?</text>
                  ) : beat.emote.kind === "tired" ? (
                    // Out of breath but kind: closed eyes, a smile, one drop of sweat.
                    <>
                      <path className={styles.mouth} d="M-13 -24 q5 4 10 0 M3 -24 q5 4 10 0" />
                      <path className={styles.mouth} d="M-8 -13 Q0 -6 8 -13" />
                      <path className={styles.drop} d="M30 -46 C36 -36 38 -30 30 -26 C22 -30 24 -36 30 -46Z" />
                    </>
                  ) : (
                    // Sad, not angry: soft brows raised in the middle, a small frown.
                    <>
                      <path className={styles.mouth} d="M-13 -30 L-4 -33 M13 -30 L4 -33" style={{ strokeWidth: 2.4 }} />
                      <circle className={styles.ink} cx="-8" cy="-23" r="2.6" />
                      <circle className={styles.ink} cx="8" cy="-23" r="2.6" />
                      <path className={styles.mouth} d="M-7 -10 Q0 -15 7 -10" />
                    </>
                  )}
                </g>
              </g>
            )}
          </svg>
        )}
        {sprite("hook", { visible: !!hookAt && !beat.lifted, style: hookAt ? move(s.hook, hookAt) : undefined })}
        {branch && sprite("box", { motion: true, visible: !!hookAt && beat.lifted, style: hookAt ? move(s.box, hookAt) : undefined })}
        {interactive && (
          <svg className={styles.overlay} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden="true">
            {!pointed && !selectedId && options.filter(({ id }) => !seen.includes(id)).map(({ id }, i) => {
              // One ring size on every actor, centred on the actor, not on its tap box.
              const hint = ringAt(id);
              if (!hint) return null;
              return (
                <circle key={id} className={styles.ripple} data-barge-ripple={id} cx={hint.x} cy={hint.y} r={hint.r}
                  style={{ animationDelay: `${i * .7}s` }} />
              );
            })}
          </svg>
        )}
        {options.map((option, index) => (
          <button
            key={option.id}
            data-hotspot-lit={(hovered === option.id) || undefined}
            type="button"
            className={styles.hotspot}
            data-hotspot={option.id}
            data-offstage={!ids.includes(option.id) || undefined}
            style={hotspotStyle(option.id)}
            aria-label={`${index + 1}. ${craneCaptions[option.id as keyof typeof craneCaptions]}: ${choiceLabel(option.label)}`}
            aria-pressed={(playing ?? selectedId) === option.id}
            disabled={!interactive}
            onClick={() => onSelect?.(option.id)}
            onPointerEnter={() => setHovered(option.id)}
            onPointerLeave={() => setHovered(undefined)}
            // Only keyboard focus lights the actor; the programmatic focus restored after «Изменить выбор» must not (R19).
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setHovered(option.id); }}
            onBlur={() => setHovered(undefined)}
          >
            <QuayPin id={option.id} number={index + 1} below={pinBelow(option.id)} />
          </button>
        ))}
      </div>
      <ArtworkLoading status={status} onRetry={() => retry((count) => count + 1)} />
    </figure>
  );
}

/** A tappable marker over an actor: only the option number, as the warehouse map (call 21.11: a name on the map
 * means nothing before the story is told; the card on the right explains the way). */
function QuayPin({ id, number, below }: { id: string; number: number; below: boolean }) {
  return (
    <span className={styles.pin} data-quay-pin={id} data-below={below || undefined} aria-hidden="true">
      <span className={styles.pinChip}>{number}</span>
    </span>
  );
}
