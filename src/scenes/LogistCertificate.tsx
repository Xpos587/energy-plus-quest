import {
  Download,
  Home,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { ImageSources } from "../components/ImageSources";
import { scoreItems } from "../components/ScoreBoard";
import { imageAsset } from "../game/imageAssets";
import type { ProfileId, Scores } from "../game/types";
import {
  exportCertificate,
  type LogistCopy,
  rankName,
} from "./certificateExport";
import { endingRestartLabel, finalScore } from "./endingCopy";
import styles from "./LogistCertificate.module.css";

const certificateArtwork = {
  student: {
    future: "scene-art/certificates-v1/student-future.webp",
    energy: "scene-art/certificates-v1/student-energy.webp",
    empathy: "scene-art/certificates-v1/student-empathy.webp",
    efficiency: "scene-art/certificates-v1/student-efficiency.webp",
  },
  professional: {
    future: "scene-art/certificates-v1/professional-energy.webp",
    energy: "scene-art/certificates-v1/professional-energy.webp",
    empathy: "scene-art/certificates-v1/professional-empathy.webp",
    efficiency: "scene-art/certificates-v1/professional-efficiency.webp",
  },
} satisfies Record<ProfileId, Record<LogistCopy["type"], string>>;

/* One target path (R15): the company site, linked inside the closing sentence. */
const companyUrl = "https://supply.gazprom-neft.ru/";
const companyLink = /Узнайте больше о (?:компании|«[^»]+»)/u;
const energyPlusUrl = "https://e-plus.media/";

export function LogistCertificate({
  profile,
  copy,
  scores,
  onRestart,
}: {
  profile: ProfileId;
  copy: LogistCopy;
  scores?: Scores;
  onRestart: () => void;
}) {
  const artwork = imageAsset(certificateArtwork[profile][copy.type]);
  const [prepared, setPrepared] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const shareDialog = useRef<HTMLDialogElement>(null);
  const shareTrigger = useRef<HTMLButtonElement>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const closeShare = () => {
    shareDialog.current?.close();
    setShareOpen(false);
    shareTrigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (shareOpen && !shareDialog.current?.open) {
      shareDialog.current?.showModal();
      shareDialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
  }, [shareOpen]);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    let active = true;
    setPrepared(undefined);
    exportCertificate(copy, artwork).then(
      (file) => {
        if (active) setPrepared(file);
      },
      () => {
        /* Download can retry on demand. */
      },
    );
    return () => {
      active = false;
    };
  }, [copy, artwork]);

  const getFile = async () => prepared ?? exportCertificate(copy, artwork);
  const download = async () => {
    setBusy(true);
    setError("");
    try {
      const file = await getFile();
      setPrepared(file);
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.name;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      setError("Не удалось скачать картинку. Попробуйте еще раз.");
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    if (!prepared) return;
    setError("");
    try {
      await navigator.share({
        files: [prepared],
        title,
        text: message,
      });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setError(
          "Не удалось отправить сертификат. Скачайте картинку и прикрепите ее к сообщению.",
        );
    }
  };
  /* Approved option B: the system sheet carries the file on touch devices; desktop sheets
     (Windows/macOS) list OS targets, not the chosen messenger, so desktop opens its share URL. */
  const canShareFile = Boolean(
    prepared &&
      typeof matchMedia === "function" &&
      matchMedia("(pointer: coarse)").matches &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [prepared] }),
  );
  /* Public per-result page (scripts/share-pages.ts) on the published address, also from dev
     and preview hosts that serve no r/<id>/ pages: its preview card carries the picture. */
  const shareUrl = `${__PUBLIC_URL__}r/${profile}-${copy.type}/`;
  /* Gender-neutral first person, same rank as the landing page heading. */
  const title = `Мое звание в игре «Доставляем радость» — «${rankName(copy.title)}»`;
  const text = `${title}. Пройдите игру и узнайте, какой вы логист.`;
  const message = `${text} ${shareUrl}`;
  const shareFileInstead = (event: MouseEvent) => {
    if (!canShareFile) return;
    event.preventDefault();
    void share();
  };
  const cta = copy.callToAction.match(companyLink);

  return (
    <section
      className={styles.profile}
      data-logist-profile={copy.type}
    >
      <article className={styles.certificate} data-logist-certificate>
        <div className={styles.art}>
          <picture>
            <ImageSources
              src={artwork}
              sizes="(max-width: 360px) 100px, (max-width: 700px) 180px, 390px"
            />
            <img
              data-certificate-art
              src={artwork}
              width={1024}
              height={1024}
              alt=""
            />
          </picture>
        </div>
        <div className={styles.copy}>
          <h1 tabIndex={-1} ref={heading}>
            {copy.title}
          </h1>
          {copy.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p data-company-cta>
            {cta ? (
              <>
                {copy.callToAction.slice(0, cta.index)}
                <a href={companyUrl} target="_blank" rel="noopener noreferrer">
                  {cta[0]}
                </a>
                {copy.callToAction.slice(cta.index! + cta[0].length)}
              </>
            ) : (
              copy.callToAction
            )}
          </p>
          {scores && (
            <div
              className={styles.totals}
              data-certificate-totals
              role="group"
              aria-label="Итоговые баллы"
            >
              {scoreItems.map((item) => (
                <div data-metric={item.key} key={item.key}>
                  <span>
                    <item.icon aria-hidden="true" size={26} strokeWidth={2.2} />
                    <strong>{finalScore(scores[item.key])}</strong>
                  </span>
                  <em>{item.label}</em>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
      <div className={styles.resultActions}>
        <button
          className={styles.shareTrigger}
          data-certificate-actions
          type="button"
          ref={shareTrigger}
          aria-haspopup="dialog"
          aria-expanded={shareOpen}
          onClick={() => {
            setError("");
            setShareOpen(true);
          }}
        >
          <Share2 className="action-icon" size={21} aria-hidden="true" />
          Поделиться
        </button>
        <nav className={styles.secondaryActions} aria-label="Продолжить игру">
          <button
            type="button"
            onClick={onRestart}
            aria-label={endingRestartLabel}
            title={endingRestartLabel}
          >
            <RotateCcw aria-hidden="true" size={22} />
          </button>
          <a
            href={energyPlusUrl}
            aria-label="Сайт «Энергии+»"
            title="Сайт «Энергии+»"
          >
            <Home aria-hidden="true" size={22} />
          </a>
        </nav>
      </div>
      <dialog
        ref={shareDialog}
        className={styles.shareDialog}
        aria-labelledby="ending-share-title"
        aria-describedby="ending-share-description"
        onCancel={(event) => {
          event.preventDefault();
          closeShare();
        }}
        onClose={closeShare}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>(
            "button:not(:disabled), a[href]",
          );
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const r = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            closeShare();
        }}
      >
        <button
          type="button"
          className={styles.closeShare}
          onClick={closeShare}
          aria-label="Закрыть"
          title="Закрыть"
        >
          <X size={23} aria-hidden="true" />
        </button>
        <h2 id="ending-share-title">Поделиться званием</h2>
        <p id="ending-share-description">
          {canShareFile
            ? "Откроется меню телефона: выберите чат — сертификат уйдет картинкой вместе со ссылкой на игру."
            : "В чате ссылка раскроется в карточку с вашим сертификатом. Картинку можно скачать и прикрепить к сообщению."}
        </p>
        <nav className={styles.social} aria-label="Поделиться ссылкой">
          <a
            href={`https://t.me/share/url?${new URLSearchParams({ url: shareUrl, text })}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={shareFileInstead}
          >
            <SocialIcon channel="telegram" />
            Telegram
          </a>
          <a
            href={`https://vk.com/share.php?${new URLSearchParams({ url: shareUrl, title, image: `${shareUrl}card.jpg` })}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={shareFileInstead}
          >
            <SocialIcon channel="vk" />
            ВКонтакте
          </a>
          <a
            href={`https://max.ru/:share?${new URLSearchParams({ text: message })}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={shareFileInstead}
          >
            <SocialIcon channel="max" />
            MAX
          </a>
        </nav>
        <div className={styles.fileActions}>
          <button type="button" onClick={download} disabled={busy}>
            <Download size={21} aria-hidden="true" />
            {busy ? "Сохраняем картинку…" : "Скачать картинку для сторис"}
          </button>
        </div>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </dialog>
    </section>
  );
}

function SocialIcon({ channel }: { channel: "max" | "telegram" | "vk" }) {
  if (channel === "max")
    return (
      <img
        src={`${import.meta.env.BASE_URL}brand/max-official.svg`}
        width="24"
        height="24"
        alt=""
      />
    );
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d={
          channel === "telegram"
            ? "M21.8 3.4 18.5 20c-.2 1-1 1.2-1.8.7l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.4-8.5c.4-.4-.1-.6-.6-.3L5.9 13.2 1 11.7c-1-.3-1-1 .2-1.5L20.4 2.8c.9-.3 1.6.2 1.4.6Z"
            : "M2 5.5h3.8c.3 5.7 2.7 8.1 4.6 8.6V5.5H14v4.9c1.9-.2 4-2.5 4.7-4.9h3.6c-.6 3-2.8 5.2-4.3 6.1 1.5.8 4.1 2.8 5 6.4h-4c-.8-2.4-2.6-4.2-5-4.4V18h-.4C6.9 18 2.4 13.5 2 5.5Z"
        }
      />
    </svg>
  );
}
