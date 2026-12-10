import { Pointer } from "lucide-react";
import layout from "./CarrierChoiceLayout.module.css";
import styles from "./CarrierTapHint.module.css";

/** The map itself is the only choice; one line says how. */
export function CarrierTapHint({
  selectedId,
  text = "Нажмите на фуру — или подберите ее автоматически",
  align,
}: {
  selectedId?: string;
  text?: string;
  /** Phones: start keeps the centre-top of the picture free for markers there (crane 1 on the quay). */
  align?: "start";
}) {
  return (
    <p
      className={`${styles.tapHint} ${layout.layout}`}
      data-carrier-tap-hint
      data-active={selectedId ? "" : undefined}
      data-align={align}
    >
      <span className={styles.tapIcon} aria-hidden="true">
        <Pointer />
      </span>
      <span>{text}</span>
    </p>
  );
}
