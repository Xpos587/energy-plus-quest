import { ArrowLeft, ArrowRight, ChartLine, Heart, Zap } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";
import { sceneChoiceImage } from "../scenes/artwork";
import { imageAsset } from "../game/imageAssets";
import { usePageTitle } from "./usePageTitle";
import { BrandLockup } from "./BrandLockup";
import styles from "./GameIntro.module.css";
import { progressSteps, routeArt, routeStamp } from "./stageProgress";

/* Egor 25.11: no stage names, only what happens at each stage. */
const stageCaptions = ["Выбор перевозчика", "Погрузка на фуру", "Хранение на складе", "Погрузка на баржу", "Последняя миля"];

// Notion «Копирайтинг», редакция 01.12.
// Teo 05.12: no hanging short words at line ends (\u00a0 binds them to the next word).
const parcelStory = "Главное правило в\u00a0логистике\u00a0— все грузы важны: и\u00a0многотонная турбина, и\u00a0посылка для близкого человека. Провезите подарок на\u00a0Крайний Север по\u00a0всем звеньям маршрута, а\u00a0мы расскажем, к\u00a0какому типу логистов вы\u00a0принадлежите.";
const invitation = "В игре вы будете решать задачи, с которыми сталкивается каждый логист.";
const metricLead = "Ваши решения принесут вам баллы по трем шкалам:";

/* Same icons as the in-game score delta, so the player recognises them later.
   One noun phrase per metric reads straight after the lead above it. */
const metrics = [
  {
    key: "energy",
    title: "Энергия",
    text: "За экономию сил, топлива или денег.",
    Icon: Zap,
  },
  {
    key: "empathy",
    title: "Эмпатия",
    text: "За заботу о героях игры.",
    Icon: Heart,
  },
  {
    key: "efficiency",
    title: "Эффективность",
    text: "За быструю доставку и оптимальное распределение ресурсов.",
    Icon: ChartLine,
  },
];

const introWorld = sceneChoiceImage("lastmile");
const introWorldTall = imageAsset("scene-art/lastmile-family-v1/revision-36/intro-tall.webp");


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
                {/* Fedya, Grisha 23.12: the leg of «Д», the stem of «р», the text and the button share one left edge.
                    Each line cancels its own glyph side bearing. */}
                <span className={styles.titleLead}>Доставляем</span> <br />
                <span className={styles.titleTail}>радость</span>
              </h1>
              <p className={styles.promise}>Привезите подарок на Крайний Север и узнайте, какой вы логист!</p>
              <button
                className={styles.primary}
                data-intro-enter
                type="button"
                onClick={() => turnPage(0)}
              >
                Начать игру <ArrowRight aria-hidden="true" size={25} />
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
                      {/* Teo 04.12: no visible sheet title or address; the stamp stays. */}
                      <h1 id="intro-title" className={styles.hiddenTitle}>Маршрутный лист</h1>
                      <div className={styles.letterHead}>
                        <p className={styles.invitation}>{invitation}</p>
                        <span className={styles.stamp} aria-hidden="true">
                          <img src={routeStamp} alt="" />
                        </span>
                      </div>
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
                                <b className={styles.metricTitle}>{title}</b>
                              </strong>{" "}
                              <span>{text}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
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
                  <ArrowLeft className="action-icon" size={24} aria-hidden="true" />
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
                    Правила игры{" "}
                    <ArrowRight className="action-icon" size={24} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    className={styles.primary}
                    data-intro-start
                    type="button"
                    onClick={onStart}
                  >
                    Выбрать героя <ArrowRight className="action-icon" size={24} aria-hidden="true" />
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
