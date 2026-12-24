import assert from "node:assert/strict";
import { access, cp, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseSync } from "rolldown/utils";
import sharp from "sharp";

const media = /\.(?:avif|webp|png|jpe?g|gif|svg|ico|mp4|webm|woff2?|ttf|otf|mp3|ogg|wav)$/i;
const IMAGE_LIMIT = 500_000; // Energy+ checklist: images at most 500 KB.
const raster = /\.(?:avif|webp|png|jpe?g)$/i;

/** Re-encode a too heavy staged image with the highest quality that fits. Pixel size is kept, except for the
 * retina city plates: they are only stretched by CSS, and at full size they do not fit at any sane quality. */
async function capImage(file) {
  if (!raster.test(file) || (await stat(file)).size <= IMAGE_LIMIT) return;
  const input = await readFile(file);
  const avif = /\.avif$/i.test(file);
  assert(avif || /\.webp$/i.test(file), `Image over 500 KB cannot be recompressed: ${file}`);
  const { width } = await sharp(input).metadata();
  const scales = /scene1-v4[\/]plate-[a-z]+-v\d+@2x\.webp$/.test(file) ? [0.75] : [1];
  for (const scale of scales) for (const quality of avif ? [58, 52, 46, 40, 34] : [86, 82, 78, 74, 68, 62, 54, 46, 38, 30]) {
    const image = sharp(input).resize({ width: Math.round(width * scale) });
    const output = await (avif ? image.avif({ quality, effort: 4 })
      : image.webp({ quality, alphaQuality: quality < 46 ? 60 : 90, effort: 6, smartSubsample: true })).toBuffer();
    if (output.length > IMAGE_LIMIT) continue;
    console.log(`Recompressed q${quality} x${scale} ${Math.round(input.length / 1000)} -> ${Math.round(output.length / 1000)} KB ${file.split("/").slice(-3).join("/")}`);
    return writeFile(file, output);
  }
  assert.fail(`Cannot fit into 500 KB: ${file}`);
}

async function files(root, prefix = "") {
  const entries = await readdir(join(root, prefix), { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory()
    ? files(root, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]))).flat();
}

/** Copy only generated code and referenced media, never whole public directories. */
export async function stageStatic(source, destination, nginxConfig) {
  source = resolve(source);
  destination = resolve(destination);
  assert(destination !== source && !destination.startsWith(source + "/"), "Stage outside the build directory");
  const html = await readFile(join(source, "index.html"), "utf8");
  assert.match(html, /<script\b[^>]*type="module"[^>]*src="\.\/assets\/[^" ]+\.js"/, "Expected a standard minified multi-file build");
  // The Energy+ Yandex.Metrika counter is the one remote resource the customer requires.
  assert(!/(?:src|href)=["'](?:https?:)?\/\/(?!mc\.yandex\.ru\/)/i.test(html), "Remote entrypoint dependency");
  const paths = await files(source);
  const codePaths = paths.filter(file => /^assets\/.*\.(?:js|css)$/.test(file));
  const texts = [html];
  const literals = new Set();
  for (const file of codePaths) {
    const text = await readFile(join(source, file), "utf8");
    texts.push(text);
    if (!file.endsWith(".js")) continue;
    const parsed = parseSync(file, text);
    assert.equal(parsed.errors.length, 0, `Cannot inspect ${file}`);
    const visit = node => {
      if (!node || typeof node !== "object") return;
      if (node.type === "Literal" && typeof node.value === "string") literals.add(node.value);
      if (node.type === "TemplateElement") literals.add(node.value.cooked ?? node.value.raw);
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(visit);
        else if (value && typeof value === "object") visit(value);
      }
    };
    visit(parsed.program);
  }
  const text = texts.join("\n");
  const fragments = [...literals];
  const referenced = file => {
    if (file.startsWith("assets/")) return text.includes(basename(file));
    return text.includes(file) || fragments.some(value => value.includes(file)) ||
      (literals.has(basename(file)) && fragments.some(value => value.endsWith(dirname(file) + "/")));
  };
  const manifest = await readFile(join(source, "static-image-replacements.json"), "utf8")
    .catch(error => { if (error.code === "ENOENT") return "{}"; throw error; });
  const replaced = new Set();
  for (const [original, replacement] of Object.entries(JSON.parse(manifest))) {
    assert(typeof replacement === "string" && /^assets\/[^/]+\.webp$/.test(replacement), "Invalid optimized image replacement");
    assert(!original.split("/").includes("..") && !original.startsWith("/"), "Invalid original image path");
    await access(join(source, replacement));
    assert(referenced(replacement), `Unreferenced replacement: ${replacement}`);
    replaced.add(original);
  }
  const selected = paths.filter(file =>
    ["index.html", "README-DEPLOY.txt", "quest-cache.js"].includes(file) ||
    codePaths.includes(file) ||
    /^r\/[a-z]+-[a-z]+\/(?:index\.html|card\.jpg)$/.test(file) || // share previews, scripts/share-pages.ts
    /^fonts\/(?:OFL[^/]*\.txt|LICENSE[^/]*)$/.test(file) ||
    // Originals that have an optimized copy in assets/ are never requested: imageAsset() resolves to the copy.
    // The barge scene derives some names at runtime (plate-tall), so keep its layers that have no copy.
    (media.test(file) && !replaced.has(file) && (/^scene-art\/barge-v7\/(?:wide|desk|mid|tall)\//.test(file) || referenced(file))),
  );
  // The scene 1 city builds its plate/atlas URLs at runtime (wide/tall,
  // @2x). Fail even in --stage-only packaging if a variant would be omitted.
  for (const file of [
    ...["wide", "tall"].flatMap(plate => [`scene1-v4/plate-${plate}-v18.webp`, `scene1-v4/plate-${plate}-v18@2x.webp`, `scene1-v4/trucks-${plate}.webp`]),
    "scene1-v4/smoke.webp",
  ]) {
    assert(selected.includes(file), `Missing required city image in staging selection: ${file}`);
  }
  // Final screens use several context variants. A successful build must not
  // silently omit one when its runtime URL becomes dynamically constructed.
  const endings = [
    ...["alva", "khor", "arseniy"].flatMap(recipient =>
      ["boat", "camera"].map(parcel => `scene-art/resolution-v2/${recipient}-${parcel}.webp`)),
    ...["alva", "khor", "arseniy"].map(recipient => `scene-art/berries-v1/${recipient}.webp`),
    ...["student", "professional"].flatMap(profile =>
      ["energy", "empathy", "efficiency", ...(profile === "student" ? ["future"] : [])]
        .map(type => `scene-art/certificates-v1/${profile}-${type}.webp`)),
  ];
  const replacements = JSON.parse(manifest);
  for (const file of endings) {
    const family = dirname(file);
    if (text.includes(family))
      assert(selected.includes(replacements[file] ?? file), `Missing required ending artwork in staging selection: ${file}`);
  }
  await mkdir(destination, { recursive: true });
  const queue = [...selected];
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      await mkdir(dirname(join(destination, file)), { recursive: true });
      await cp(join(source, file), join(destination, file));
      if (media.test(file)) await capImage(join(destination, file));
    }
  }));
  await cp(nginxConfig, join(destination, "nginx-joydelivery.conf"));
  console.log(`Staged ${selected.length} runtime/support files; excluded ${paths.length - selected.length} unused or replaced files.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [, , source, destination, config] = process.argv;
  assert(source && destination && config, "Usage: stage-static.mjs DIST STAGE NGINX_CONFIG");
  await stageStatic(source, destination, config);
}
