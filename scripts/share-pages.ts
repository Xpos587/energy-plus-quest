import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import type { Plugin, ResolvedConfig } from "vite";
import { rankName } from "../src/scenes/certificateExport.ts";

export { rankName };
/** Absolute game address for share links, previews and the story footer (vite.config.ts defines it for the client). */
export const publicUrl = () => {
  const base = new URL(process.env.PUBLIC_URL || "https://e-plus.media/specprojects/joydelivery/");
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  return base.href;
};

const run = promisify(execFile);
/* Same scenario blocks as endingCopy.ts titles; types valid per profile as in logistType. */
const titleIds = { future: "3AC343FF", energy: "70146CB8", empathy: "5A9BBBF0", efficiency: "2385D203" };
export const shareCards = [
  ...(["future", "energy", "empathy", "efficiency"] as const).map((type) => ({ profile: "student", type })),
  ...(["energy", "empathy", "efficiency"] as const).map((type) => ({ profile: "professional", type })),
].map(({ profile, type }) => ({
  id: `${profile}-${type}`,
  type,
  art: `scene-art/certificates-v1/${profile}-${type}.webp`,
}));
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/* Data URIs: stage-static publishes only index.html and card.jpg from r/<id>/. */
const certificateLead = "Участник игры «Доставляем радость» получил звание";
export type SharePageAssets = { art: string; brand: string; regular: string; medium: string };
const diamond = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 0 32 16 16 32 0 16z' fill='%23ff5500'/%3E%3C/svg%3E")`;

/* The recipient sees the sender's certificate (same paper, frame and corners as the
   downloadable story image in certificateExport.ts), third person, no player data. */
export function sharePage(rank: string, pageUrl: string, assets: SharePageAssets) {
  const image = `${pageUrl}card.jpg`;
  const title = `${certificateLead} «${rank}»`;
  const previewTitle = `Сертификат: ${rank}`;
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escape(title)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Доставляем радость — Энергия+">
<meta property="og:url" content="${escape(pageUrl)}">
<meta property="og:title" content="${escape(previewTitle)}">
<meta property="og:image" content="${escape(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(`Сертификат: звание «${rank}»`)}">
<meta property="vk:image" content="${escape(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../brand/favicon-32.png" sizes="32x32">
<style>
@font-face{font-family:"Normalidad Compact";src:url(${assets.regular}) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Normalidad Compact";src:url(${assets.medium}) format("woff2");font-weight:500;font-display:swap}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px 24px;background:#e3dfd5;color:#353535;font-family:"Normalidad Compact",Arial,sans-serif;text-align:center}
main{width:min(1040px,100%);display:grid;justify-items:center;gap:32px}
.certificate{position:relative;width:100%;display:grid;align-items:center;gap:clamp(24px,4vw,48px);padding:clamp(36px,5vw,64px) clamp(24px,5vw,64px);background:#ffffff;border:4px solid #2e73f0;box-shadow:inset 0 0 0 8px #ffffff,inset 0 0 0 9px #2e73f0,0 24px 64px rgb(18 55 80/.14)}
.certificate::before{--d:clamp(22px,3vw,32px);content:"";position:absolute;inset:calc(var(--d)/-2 - 2px);pointer-events:none;background:${diamond} 0 0/var(--d) no-repeat,${diamond} 100% 0/var(--d) no-repeat,${diamond} 0 100%/var(--d) no-repeat,${diamond} 100% 100%/var(--d) no-repeat}
.text{display:grid;justify-items:center}
.brand{display:block;width:min(400px,100%);height:auto}
/* Classic certificate heading: light caps between hairlines, so the rank stays the headline. */
h1{display:flex;align-items:center;gap:.6em;margin:clamp(24px,4vw,44px) 0 0;color:#2e73f0;font-size:clamp(24px,2.6vw,32px);font-weight:400;line-height:1;letter-spacing:.08em;text-transform:uppercase}
h1::before,h1::after{content:"";width:clamp(32px,5vw,64px);height:1px;background:linear-gradient(90deg,transparent,#2e73f0)}
h1::after{margin-left:-.08em;transform:scaleX(-1)}
.lead{max-width:20em;margin:16px 0 0;font-size:clamp(18px,2vw,23px);line-height:1.35}
.rank{margin:12px 0 0;color:#2e73f0;font-size:clamp(32px,4.4vw,52px);font-weight:500;line-height:1.08}
.rank::after{content:"";display:block;width:72px;height:3px;margin:20px auto 0;background:#ff5500}
.art{display:block;width:100%;max-width:440px;height:auto;justify-self:center;border-radius:6px}
.cta{display:inline-flex;align-items:center;min-height:48px;padding:12px 28px;border:1px solid #2e73f0;border-radius:10px;background:#fff;color:#353535;font-size:19px;font-weight:500;text-decoration:none}
.cta:hover{background:#e4e5e9}
/* Project policy (tests/interaction-decorations.spec.ts): focus ring without outline. */
.cta:focus-visible{outline:none;box-shadow:0 0 0 3px #e3dfd5,0 0 0 6px #ff5500}
@media (max-width:480px){body{padding:20px 12px}.certificate{padding:30px 16px;gap:20px;grid-template-columns:minmax(0,1fr)}.text{min-width:0;width:100%;grid-template-columns:minmax(0,1fr)}.brand{width:clamp(282px,100%,400px)}h1{font-size:clamp(17px,5vw,22px)}h1::before,h1::after{width:5vw}.rank{font-size:clamp(24px,7vw,32px)}.cta{font-size:17px}}
@media (min-width:760px){.certificate{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.art{order:-1}}
</style>
</head>
<body>
<main>
<article class="certificate">
<div class="text">
<img class="brand" src="${assets.brand}" width="484" height="66" alt="Энергия+ и Газпромнефть‑Снабжение">
<h1>Сертификат</h1>
<p class="lead">${certificateLead}</p>
<p class="rank">${escape(rank)}</p>
</div>
<img class="art" src="${assets.art}" width="720" height="720" alt="">
</article>
<a class="cta" href="../../?start">Пройти игру самому</a>
</main>
</body>
</html>
`;
}

/** Link previews for share buttons: one public page and 1200×630 card per result, no player data. */
export function sharePages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "quest-share-pages",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      if (config.mode === "test" || config.build.ssr || config.build.write === false) return;
      const base = publicUrl();
      const scenario = await readFile(path.join(config.root, "docs/scenario.md"), "utf8");
      const output = path.resolve(config.root, config.build.outDir);
      const work = await mkdtemp(path.join(tmpdir(), "quest-share-"));
      try {
        const ranks = shareCards.map((card) => {
          const block = scenario.match(new RegExp(`id="${titleIds[card.type]}"[^\\n]*\\n> (.+)`));
          if (!block) throw new Error(`Missing scenario title ${titleIds[card.type]}`);
          return rankName(block[1]);
        });
        const fonttools = ["tool", "run", "--from", "fonttools==4.65.0", "--with", "brotli==1.2.0"];
        const glyphs = `Сертификат СЕРТИФИКАТ ${certificateLead} Пройти игру самому ${ranks.join("")}`;
        const fonts = Object.fromEntries(await Promise.all((["regular", "medium"] as const).map(async (weight) => {
          const source = path.join(config.publicDir, `fonts/normalidad-compact-${weight}.woff2`);
          // Pango needs a decompressed font. Standalone HTML gets only its own glyphs.
          const ttf = path.join(work, `${weight}.ttf`);
          const subset = path.join(work, `${weight}.woff2`);
          await run("uv", [...fonttools, "fonttools", "ttLib.woff2", "decompress", source, "-o", ttf]);
          await run("uv", [...fonttools, "pyftsubset", source, `--text=${glyphs}`, "--flavor=woff2", "--name-IDs=*", `--output-file=${subset}`]);
          return [weight, { ttf, uri: `data:font/woff2;base64,${(await readFile(subset)).toString("base64")}` }];
        }))) as Record<"regular" | "medium", { ttf: string; uri: string }>;
        const text = (markup: string, weight: "regular" | "medium", size: number, width: number, color: string, spacing = 0) =>
          sharp({ text: { text: `<span foreground="${color}" letter_spacing="${spacing * 1024}">${markup}</span>`, font: `Normalidad Condensed ${weight === "medium" ? "Medium" : "Regular"} ${size}`, fontfile: fonts[weight].ttf, width, align: "centre", rgba: true, wrap: "word" } }).png().toBuffer();
        const lockup = path.join(config.publicDir, "brand/quest-brand-lockup.svg");
        const brand = await sharp(lockup, { density: 300 }).resize(470).png().toBuffer();
        const brandUri = `data:image/svg+xml;base64,${(await readFile(lockup)).toString("base64")}`;
        /* Same paper, double frame and orange corner diamonds as the story image (certificateExport.ts). */
        const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect x="26" y="26" width="1148" height="578" fill="none" stroke="#2e73f0" stroke-width="4"/>
<rect x="36.5" y="36.5" width="1127" height="557" fill="none" stroke="#2e73f0"/>
${[[26, 26], [1174, 26], [26, 604], [1174, 604]].map(([x, y]) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" fill="#ff5500" transform="rotate(45 ${x} ${y})"/>`).join("")}
</svg>`);
        const size = async (input: Buffer) => (await sharp(input).metadata()) as { width: number; height: number };
        /* Text column right of the artwork, centred vertically like a certificate's body. */
        const column = 560;
        /* Same heading as the page: light blue caps between hairlines fading outwards. */
        const caps = await text("СЕРТИФИКАТ", "regular", 32, column, "#2e73f0", 2.5);
        const capsSize = await size(caps);
        const rule = 64 + 20;
        const hairline = (x: number, flip: boolean) => `<rect x="${x}" y="${Math.round(capsSize.height * 0.55)}" width="64" height="1.5" fill="url(#${flip ? "r" : "l"})"/>`;
        const title = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${capsSize.width + 2 * rule}" height="${capsSize.height}">
<defs><linearGradient id="l"><stop offset="0" stop-color="#2e73f0" stop-opacity="0"/><stop offset="1" stop-color="#2e73f0"/></linearGradient><linearGradient id="r"><stop offset="0" stop-color="#2e73f0"/><stop offset="1" stop-color="#2e73f0" stop-opacity="0"/></linearGradient></defs>
${hairline(0, false)}${hairline(capsSize.width + 2 * rule - 64, true)}
</svg>`)).composite([{ input: caps, left: rule, top: 0 }]).png().toBuffer();
        for (const [index, card] of shareCards.entries()) {
          const rank = ranks[index];
          const pageUrl = new URL(`r/${card.id}/`, base).href;
          const art = path.join(config.publicDir, card.art);
          const blocks = [
            { input: brand, gap: 0 },
            { input: title, gap: 38 },
            { input: await text(certificateLead, "regular", 27, column - 60, "#353535"), gap: 24 },
            { input: await text(escape(rank), "medium", 58, column, "#2e73f0"), gap: 20 },
            { input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="72" height="4"><rect width="72" height="4" fill="#ff5500"/></svg>'), gap: 24 },
          ];
          const sizes = await Promise.all(blocks.map(({ input }) => size(input)));
          let top = Math.round((630 - sizes.reduce((sum, { height }, i) => sum + height + blocks[i].gap, 0)) / 2);
          const directory = path.join(output, "r", card.id);
          await mkdir(directory, { recursive: true });
          await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
            .composite([
              { input: await sharp(art).resize(500, 500).toBuffer(), left: 70, top: 65 },
              { input: frame, left: 0, top: 0 },
              ...blocks.map(({ input, gap }, i) => {
                top += gap;
                const placed = { input, left: Math.round(880 - sizes[i].width / 2), top };
                top += sizes[i].height;
                return placed;
              }),
            ])
            .jpeg({ quality: 86, mozjpeg: true })
            .toFile(path.join(directory, "card.jpg"));
          const artUri = `data:image/webp;base64,${(await sharp(art).resize(720, 720).webp({ quality: 78 }).toBuffer()).toString("base64")}`;
          await writeFile(path.join(directory, "index.html"),
            sharePage(rank, pageUrl, { art: artUri, brand: brandUri, regular: fonts.regular.uri, medium: fonts.medium.uri }));
        }
      } finally {
        await rm(work, { recursive: true, force: true });
      }
    },
  };
}
