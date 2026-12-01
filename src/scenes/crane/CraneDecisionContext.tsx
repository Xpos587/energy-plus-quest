import { craneFacts } from "./artwork";
import styles from "./CraneDecisionContext.module.css";

/** The scene story on the choice screen itself: no separate briefing step before the quay. */
export function CraneDecisionContext({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className={styles.story} data-crane-decision-context>
      {paragraphs.map((text) => <p key={text} className={styles.context}>{text}</p>)}
    </div>
  );
}

/** Card body: one plain sentence (owner 26.11: the «Откуда / Когда» readout plate looked artificial). */
export function CraneFacts({ id }: { id: keyof typeof craneFacts }) {
  return (
    <div className={styles.card} data-crane-facts={id}>
      <p className={styles.note}>{craneFacts[id].note}</p>
    </div>
  );
}
