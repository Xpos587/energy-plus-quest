import styles from "../App.module.css";
import { ChartLine, Heart, Zap } from "lucide-react";
import type { Scores } from "../game/types";

/* One identity per metric (name, icon, colour via [data-metric]) shared by the
   intro, the scene goals, the result delta and the certificate. */
export const scoreItems = [
  { key: "energy", label: "Энергия", icon: Zap },
  { key: "empathy", label: "Эмпатия", icon: Heart },
  { key: "efficiency", label: "Эффективность", icon: ChartLine },
] as const;

const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

export function ScoreDelta({ scores }: { scores: Scores }) {
  // 01.12 (Федя): show each stage on the same 0–10 scale as the certificate.
  // Stored scores stay signed so route totals and player classification are unchanged.
  return (
    <fieldset className={styles.scoreDelta} data-score-delta aria-label="Изменение показателей">
      {scoreItems.map((item) => {
        const points = scores[item.key] + 5;
        return (
          <div data-score-key={item.key} data-metric={item.key} key={item.key}>
            <span>
              <item.icon
                aria-hidden="true"
                className={styles.deltaIcon}
                size={24}
                strokeWidth={2}
              />
              <strong
                data-positive={points > 0}
                data-neutral={points === 0}
              >
                {signed(points)}
              </strong>
            </span>
            <em className={styles.deltaLabel}>{item.label}</em>
        </div>
        );
      })}
    </fieldset>
  );
}
