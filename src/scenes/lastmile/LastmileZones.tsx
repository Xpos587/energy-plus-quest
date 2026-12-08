import { useEffect, useRef, useState } from "react";
import { SoftGlow } from "../SoftGlow";
import drawing from "./segmentedContours.json";
import styles from "./LastmileZones.module.css";

type Props = {
  selectedId?: string;
  onSelect?: (id: string) => void;
  focusedId?: string;
  onFocusChange?: (id: string | undefined) => void;
};
const ids = ["helicopter", "rover", "robot", "pipe-carrier"] as const;
// Teo 07.12 picked the arrows; 08.12 «подровнять»: one level row of arrows, each over the
// vehicle body (area centroid, not bbox — the rotor and tail skew that), bouncing in unison.
const arrowRowY = 1232;
const arrowX = Object.fromEntries(ids.map((id) => {
  const n = drawing.regions[id].path.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let area = 0, cx = 0;
  for (let i = 0; i < n.length; i += 2) {
    const [x1, y1, x2, y2] = [n[i], n[i + 1], n[(i + 2) % n.length], n[(i + 3) % n.length]];
    const c = x1 * y2 - x2 * y1;
    area += c; cx += (x1 + x2) * c;
  }
  return [id, cx / (3 * area)];
})) as Record<typeof ids[number], number>;
// Owner 08.12: the helicopter's arrow points at the rotor hub (measured from the revision-31 rotor sprite: the pixel opaque in every frame).
arrowX.helicopter = 587;

/**
 * The vehicles themselves are the tap targets, without name tags. Untried vehicles get a
 * bouncing arrow above them (Teo 07.12; the white breathing glow was invisible on the
 * light concrete). Pointing at one (mouse or keyboard) lights it with a glow around its
 * shape — the rest of the map is never darkened (03.11: highlight the choice, don't hide the others).
 * Contours are in plate px of the one wide drawing.
 */
export function LastmileZones({ selectedId, onSelect, focusedId, onFocusChange }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [keyboardId, setKeyboardId] = useState<string>();
  useEffect(() => { if (selectedId) setSeen(s => s.includes(selectedId) ? s : [...s, selectedId]); }, [selectedId]);
  // The marker buttons stay invisible; keyboard focus shows as the same vehicle highlight.
  useEffect(() => {
    const stage = root.current?.closest("figure");
    if (!stage) return;
    const on = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      setKeyboardId(el.matches?.("[data-hotspot]:focus-visible") ? el.dataset.hotspot : undefined);
    };
    const off = () => setKeyboardId(undefined);
    stage.addEventListener("focusin", on);
    stage.addEventListener("focusout", off);
    return () => { stage.removeEventListener("focusin", on); stage.removeEventListener("focusout", off); };
  }, []);
  const lit = selectedId ?? keyboardId ?? focusedId;
  const untried = ids.filter((id) => !lit && !selectedId && !seen.includes(id));
  return (
    <div ref={root} className={styles.overlay} data-lastmile-annotations data-lastmile-selection={selectedId} data-lastmile-lit={lit} aria-hidden="true">
      <svg className={styles.drawing} viewBox={`0 0 ${drawing.width} ${drawing.height}`} focusable="false">
        {lit && <SoftGlow className={styles.glow} data-lastmile-glow={lit} d={drawing.regions[lit as typeof ids[number]].path} />}
        {ids.map((id) => (
            <g key={id} data-lastmile-object={id} data-active={selectedId === id} data-focused={focusedId === id || undefined}>
              <path
                className={styles.zone}
                data-lastmile-zone={id}
                data-interactive={!!onSelect}
                onClick={onSelect ? () => onSelect(id) : undefined}
                onPointerEnter={onFocusChange && (() => onFocusChange(id))}
                onPointerLeave={onFocusChange && (() => onFocusChange(undefined))}
                d={drawing.regions[id].path}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
        ))}
      </svg>
      {untried.map((id) => (
        <span key={id} className={styles.arrow} data-lastmile-arrow={id} style={{ left: `${(arrowX[id] / drawing.width) * 100}%`, top: `${(arrowRowY / drawing.height) * 100}%` }} />
      ))}
    </div>
  );
}
