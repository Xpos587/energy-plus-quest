import styles from "./CraneDecisionContext.module.css";

/** The scene story on the choice screen itself: no separate briefing step before the quay. */
export function CraneDecisionContext({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className={styles.story} data-crane-decision-context>
      {paragraphs.map((text) => <p key={text} className={styles.context}>{text}</p>)}
    </div>
  );
}

