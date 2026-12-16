import styles from "./BrandLockup.module.css";

/** Stack the two marks when the route indicator leaves too little width. */
export function BrandLockup({ large = false }: { large?: boolean }) {
  return (
    <span className={`${styles.lockup} ${large ? styles.large : ""}`} data-brand-lockup>
      <img
        src={`${import.meta.env.BASE_URL}brand/quest-brand-lockup.svg`}
        alt="Энергия+ — Газпром нефть — Газпромнефть-Снабжение"
        width={484}
        height={65.94}
        style={{ display: "block", width: "100%", height: "auto", maxHeight: "none", transform: "none" }}
      />
      {!large && (
        <span className={styles.stacked}>
          <img src={`${import.meta.env.BASE_URL}brand/energy-plus-logo.svg`} alt="Энергия+" width={106} height={20.31} />
          <img src={`${import.meta.env.BASE_URL}brand/gpn-snabzhenie.svg`} alt="Газпром нефть — Газпромнефть-Снабжение" width={100} height={20.06} />
        </span>
      )}
    </span>
  );
}
