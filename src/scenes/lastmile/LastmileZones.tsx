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

/**
 * The vehicles themselves are the tap targets, without name tags. Untried vehicles
 * breathe with the same soft light around their own shape (owner 07.12: rings felt foreign); pointing at one (mouse or keyboard) lights it with a glow around its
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
  return (
    <div ref={root} className={styles.overlay} data-lastmile-annotations data-lastmile-selection={selectedId} data-lastmile-lit={lit} aria-hidden="true">
      <svg className={styles.drawing} viewBox={`0 0 ${drawing.width} ${drawing.height}`} focusable="false">
        {lit && <SoftGlow className={styles.glow} data-lastmile-glow={lit} d={drawing.regions[lit as typeof ids[number]].path} />}
        {ids.map((id, i) => {
          const idle = !lit && !selectedId && !seen.includes(id);
          return (
            <g key={id} data-lastmile-object={id} data-active={selectedId === id} data-focused={focusedId === id || undefined}>
              {idle && <SoftGlow className={styles.ripple} data-lastmile-ripple={id} d={drawing.regions[id].path} style={{ animationDelay: `${i * .7}s` }} />}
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
          );
        })}
      </svg>
    </div>
  );
}
