import { ArrowLeft, ArrowRight, ChartLine, Heart, Zap } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";
import { scenarioParagraph } from "../game/scenarioDocument";
import { sceneChoiceImage } from "../scenes/artwork";
import { imageAsset } from "../game/imageAssets";
import { usePageTitle } from "./usePageTitle";
import { BrandLockup } from "./BrandLockup";
import styles from "./GameIntro.module.css";
import { progressSteps, routeArt, routeStamp } from "./stageProgress";

/* Under each stage name: the scenario's own scene title ("Сцена N. …" minus the number). */
const stageCaptions = ["207E7D8D", "1599ECBA", "4A260F2F", "726CB289", "0ACB585F"].map(
  (id) => scenarioParagraph(id, "structure").replace(/^Сцена \d\. /, ""),
);

/* One line instead of the two canonical paragraphs (R19, 09.11): the five
   stages below are the screen's subject, the story only sets them up. */
const parcelStory = [
  scenarioParagraph("24D093EF"),
  scenarioParagraph("42DF6085"),
].join(" ");
/* The letter's own words (R19): one rule, no «Тогда вперёд!» and no second
   restatement of the destination already printed above it. */
const invitation = scenarioParagraph("38763B42");
const explanation = scenarioParagraph("4C9AA992");
const metricParts = explanation.match(
  /^(.*?) (В пути вы будете получать баллы за то, что) (.*?) \(Энергия\), (.*?) \(Эмпатия\) и (.*?) \(Эффективность\)\. (.*)$/,
);
if (!metricParts)
  throw new Error("Canonical introduction metrics structure changed");
const [, mission, , , , , canonicalPreparation] = metricParts;
const metricLead = "Ваши решения в пути приносят баллы за:";
const preparation = canonicalPreparation.replace(
  "Но сначала выберите роль, подарок и получателя.",
  "Перед началом пути выберите роль, подарок и получателя.",
);

/* Same icons as the in-game score delta, so the player recognises them later.
   One noun phrase per metric reads straight after the lead above it. */
const metrics = [
  {
    key: "energy",
    title: "Энергия",
    text: "Экономия времени, сил, топлива и денег.",
    Icon: Zap,
  },
  {
    key: "empathy",
    title: "Эмпатия",
    text: "Забота о получателе и людях рядом.",
    Icon: Heart,
  },
  {
    key: "efficiency",
    title: "Эффективность",
    text: "Решение, которое сокращает путь или ускоряет доставку.",
    Icon: ChartLine,
  },
];

const introWorld = sceneChoiceImage("lastmile");
const introWorldTall = imageAsset("scene-art/lastmile-family-v1/revision-35/intro-tall.webp");


export function GameIntro({
  onStart,
  initialPage = -1,
}: {
  onStart: () => void;
  initialPage?: number;
}) {
  const introWorldUrl = new URL(introWorld, document.baseURI).href;
  const [page, setPage] = useState(initialPage);
  usePageTitle(page < 0 ? "Доставляем радость — Энергия+" : `${page === 0 ? "Путь одной посылки" : "Маршрутный лист"} — Доставляем радость`);
  const copy = useRef<HTMLDivElement>(null);
  function turnPage(next: number) {
    setPage(next);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "instant" });
      copy.current?.focus({ preventScroll: true });
    });
  }
  return (
    <div
      className={styles.intro}
      data-intro-page={page < 0 ? "cover" : page}
      style={{ "--intro-world": `url("${introWorldUrl}")` } as CSSProperties}
    >
      <header className={styles.brand}>
        <BrandLockup large />
      </header>
      <main className={styles.main} id="quest-main">
        {page < 0 ? (
          <section className={styles.cover} aria-labelledby="intro-title">
            {/* Owner 25.11: on landscape screens the cover art continues up into the sky instead of leaving it empty. */}
            <picture className={styles.coverPicture}>
              <source media="(min-width: 701px) and (orientation: landscape)" srcSet={introWorldTall} />
              <img className={styles.coverArt} src={introWorld} alt="" fetchPriority="high" />
            </picture>
            <div className={styles.copy}>
              <h1 id="intro-title">
                Доставляем <br />
                радость
              </h1>
              <p className={styles.promise}>{mission}</p>
              <button
                className={styles.primary}
                data-intro-enter
                type="button"
                onClick={() => turnPage(0)}
              >
                Далее <ArrowRight aria-hidden="true" size={25} />
              </button>
            </div>
          </section>
        ) : (
          <section
            className={styles.lesson}
            aria-labelledby="intro-title"
            data-page={page}
          >
            <div className={styles.lessonInner}>
              <div ref={copy} tabIndex={-1} className={styles.page} key={page}>
                {page === 0 ? (
                  <>
                    <h1 id="intro-title">Путь одной посылки</h1>
                    <p className={styles.lead}>{parcelStory}</p>
                    <ol
                      className={styles.route}
                      aria-label="Этапы доставки в игре"
                    >
                      {progressSteps.map((step, index) => (
                        <li className={styles.stop} key={step.id}>
                          <span className={styles.stopArt}>
                            <img data-stage={step.id} src={routeArt[step.id]} alt="" />
                            <b aria-hidden="true">{index + 1}</b>
                          </span>
                          <span className={styles.stopLink} aria-hidden="true" />
                          <span className={styles.stopLabel}>{step.label}</span>
                          <span className={styles.stopCaption}>{stageCaptions[index]}</span>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <>
                    <article
                      className={styles.letter}
                      aria-label="Маршрутный лист"
                    >
                      <header className={styles.letterHead}>
                        <div>
                          <h1 id="intro-title">Маршрутный лист</h1>
                          <p className={styles.address}>
                            <span className={styles.fieldName}>
                              Пункт назначения
                            </span>{" "}
                            <strong className={styles.destination}>
                              Крайний Север
                            </strong>
                          </p>
                        </div>
                        <span className={styles.stamp} aria-hidden="true">
                          <img src={routeStamp} alt="" />
                        </span>
                      </header>
                      <p className={styles.invitation}>{invitation}</p>
                      <div className={styles.scoring}>
                        <p className={styles.metricLead}>{metricLead}</p>
                        <ul className={styles.metrics} aria-label="Показатели">
                          {metrics.map(({ key, title, text, Icon }) => (
                            <li key={key} data-metric={key}>
                              <strong>
                                <Icon
                                  className={styles.metricIcon}
                                  aria-hidden="true"
                                  size={26}
                                  strokeWidth={2.2}
                                />
                                {title}
                              </strong>{" "}
                              <span>{text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className={styles.preparation}>{preparation}</p>
                    </article>
                  </>
                )}
              </div>
              <nav className={styles.lessonActions} aria-label="Вступление">
                <button
                  className={styles.secondary}
                  type="button"
                  onClick={() => turnPage(page - 1)}
                >
                  <ArrowLeft size={24} aria-hidden="true" />
                  <span>Назад</span>
                </button>
                <span
                  className={styles.steps}
                  role="img"
                  aria-label={`Шаг ${page + 1} из 2`}
                >
                  {[0, 1].map((step) => (
                    <i key={step} data-active={step === page} />
                  ))}
                </span>
                {page === 0 ? (
                  <button
                    className={styles.primary}
                    data-intro-next
                    type="button"
                    onClick={() => turnPage(1)}
                  >
                    К маршрутному листу{" "}
                    <ArrowRight size={24} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    className={styles.primary}
                    data-intro-start
                    type="button"
                    onClick={onStart}
                  >
                    Собрать посылку <ArrowRight size={24} aria-hidden="true" />
                  </button>
                )}
              </nav>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
