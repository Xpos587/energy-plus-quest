import { scenarioParagraph } from "../../game/scenarioDocument";
import styles from "../crane/CraneDecisionContext.module.css";

/** The situation in the scenario's own words; the map shows the swamps and the river. */
export const lastmileSituation = scenarioParagraph("5214BC84");

/** Result headings: what happened, in plain words, no score verdict (Teo, 05.11). */
export const lastmileHeadings = {
  helicopter: "Быстро, дорого, но перевезли еще трубы",
  rover: "Когда бездорожье не помеха",
  robot: "Тележка увязла в грунте",
  "pipe-carrier": "До берега — да, через речку — нет",
} as const;

export function LastmileDecisionContext() {
  return <p className={styles.context} data-lastmile-decision-context>{lastmileSituation}</p>;
}
