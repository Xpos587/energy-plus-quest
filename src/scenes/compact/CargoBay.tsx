import { type RefObject, useId } from "react";
import { preparationCardArtwork } from "../../game/artwork";
import { ArtworkLoading } from "../../components/ArtworkLoading";
import { useArtworkLoading } from "../../components/useArtworkLoading";
import { detailImageAsset, imageAsset } from "../../game/imageAssets";
import type { CarrierId, ParcelId } from "../../game/types";
import styles from "./CompactSectors.module.css";
import { defaultLayout, layoutRegions } from "./layout";

// Coordinates are normalized from each V26 composition independently.
export const cargoSpaces = layoutRegions(defaultLayout, "wide");
export const portraitCargoSpaces = layoutRegions(defaultLayout, "portrait");
export const unloadedCargoSpaces = layoutRegions(defaultLayout, "unloaded");
/** Compact loader's tablet stand on the floor between the trailer axles and the tractor. */
export const compactTerminal = {
  wide: { x: 420, y: 372, width: 92, height: 132 },
  portrait: { x: 420, y: 606, width: 92, height: 132 },
};

function TerminalStand({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x + 2} ${y + 2}) scale(1.2)`} data-compact-terminal
      stroke="#1d2b45" strokeWidth="2.2" strokeLinejoin="round">
      <ellipse cx="36" cy="102" rx="30" ry="5" fill="#1d2b45" opacity="0.16" stroke="none" />
      <rect x="13" y="94" width="46" height="8" rx="3" fill="#8e9cb1" />
      <rect x="32" y="44" width="8" height="51" fill="#c3cdd9" />
      {/* A tablet in a holder: a digital tool, not a signboard. The screen shows
          the loading plan with the slot it picked (the Compact sign idea). */}
      <rect x="27" y="40" width="18" height="8" rx="2" fill="#8e9cb1" />
      <g transform="rotate(-6 36 26)">
        <rect x="1" y="2" width="70" height="48" rx="8" fill="#1d2b45" />
        <circle cx="36" cy="6.5" r="1.3" fill="#5b6b85" stroke="none" />
        <rect x="6" y="10" width="60" height="35" rx="2" fill="#eef6ff" strokeWidth="1.2" />
        <rect x="6" y="10" width="60" height="6" fill="#4ba3ef" stroke="none" />
        <g stroke="#26395c" strokeWidth="1.6" fill="none">
          <rect x="12" y="20" width="33" height="16" rx="1" />
          <path d="M45 24 H52 L58 29 V36 H45" />
          <path d="M23 20 V36 M34 20 V36 M12 28 H45" strokeWidth="1" opacity="0.5" />
        </g>
        <rect x="34.5" y="20.5" width="10" height="7.5" fill="#ffb02e" stroke="none" />
        <circle cx="18" cy="39" r="2.4" fill="#26395c" stroke="none" />
        <circle cx="40" cy="39" r="2.4" fill="#26395c" stroke="none" />
        <circle cx="53" cy="39" r="2.4" fill="#26395c" stroke="none" />
      </g>
    </g>
  );
}

// Silhouettes use the actual parcel art. The boat keeps the same width as in
// the loaded truck; the other two are sized against the small restraint slots.
const waitingGift = {
  boat: { source: imageAsset('compact-art/boat-zone1-axle-v53.png'), crop: '82 434 500 130', size: [380, 99], path: 'M12 67Q12 30 55 21L125 7 162 12 353 28 406 31 423 12 466 8 482 19 485 35 497 49 498 79 473 101 426 114 124 117 67 114 39 100 19 84Z' },
  camera: { source: preparationCardArtwork.camera, crop: '500 240 680 430', size: [77, 49], path: 'M48 297L94 219 147 165 234 154 262 126 316 120 350 86 441 89 485 103 571 151 589 168 609 173 651 250 664 313 654 348 606 370 584 366 550 410 495 423 385 407 331 376 242 380 174 394 145 381 138 354 75 361 48 342Z M144 205L104 241 74 300 69 319 85 337 145 333Z M583 197L604 306 600 332 621 341 635 319 631 285 600 227Z' },
  socks: { source: preparationCardArtwork.socks, crop: '480 80 740 680', size: [71, 65], path: 'M237 78L382 115 358 195 326 297 327 367 347 431 388 526 402 590 385 634 354 660 306 669 266 657 228 620 193 558 168 506 131 449 92 430 77 395 78 362 96 337 153 300 185 223 209 146Z M441 69L583 94 586 115 578 167 567 227 559 301 581 357 615 411 653 468 671 531 652 579 617 613 574 625 528 610 483 564 444 505 408 445 370 415 344 373 344 330 370 280 394 220 410 136Z' },
};

export function CargoBay({
  placement,
  focused,
  portrait = false,
  canvasHeight = 520,
  image,
  imageHeight,
  carrier,
  regions,
  terminal,
  parcel,
  autoActive,
  feedbackContainer,
  offsetY = (canvasHeight - (portrait ? 874 : 520)) / 2,
}: {
  placement?: number;
  focused?: string;
  portrait?: boolean;
  canvasHeight?: number;
  image?: string;
  imageHeight?: number;
  carrier?: CarrierId;
  regions?: typeof cargoSpaces;
  /** Draws the Compact stand and its choice outline when the choice is open. */
  terminal?: (typeof compactTerminal)["wide"];
  parcel?: ParcelId;
  autoActive?: boolean;
  feedbackContainer?: RefObject<HTMLElement | null>;
  offsetY?: number;
}) {
  const edgeMask = useId();
  const cabClip = useId();
  const cabHue = useId();
  const cabBlue = useId();
  const glow = useId();
  const giftMask = useId();
  const gift = parcel ? waitingGift[parcel] : undefined;
  const [cropX, cropY, cropWidth, cropHeight] = gift?.crop.split(" ").map(Number) ?? [];
  const cabMask = useId();
  // The carrier choice is identified by color on the city map. Keep that
  // identity on the same truck here without recoloring cargo or surroundings.
  const hue = carrier === "old" ? 150 : carrier === "old4" ? 200 :
    carrier === "crew" || carrier === "express" ? -80 : undefined;
  const expandedBackground = portrait && canvasHeight > (imageHeight ?? 874);
  const source = image ?? imageAsset(portrait
    ? 'compact-art/compact-environment-v53-portrait.png'
    : 'compact-art/compact-environment-v54-wide.png');
  const artwork = useArtworkLoading<SVGImageElement>(detailImageAsset(source), source);
  return (
    <svg
      className={styles.art}
      viewBox={`0 0 1040 ${canvasHeight}`}
      aria-hidden={artwork.status === "ready" ? true : undefined}
      data-cargo-view="side-2d"
      data-artwork-ready={artwork.status === "ready"}
    >
      <title>Грузовой отсек</title>
      <defs>
        {/* R19: a lit place feathers out instead of showing a hard box. */}
        <filter id={glow} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8" /></filter>
        {hue !== undefined && <>
          <clipPath id={cabClip}>
            <path transform={`translate(0 ${offsetY})`} d={portrait
              ? "M825 313 L870 313 L880 330 L924 333 L981 355 L1015 389 L1039 453 L1040 675 L1000 685 L948 670 L929 640 L891 610 L853 600 L827 600 Z"
              : "M825 69 L870 69 L880 84 L924 86 L981 109 L1015 145 L1039 210 L1040 430 L1000 440 L948 425 L929 395 L891 365 L853 355 L827 355 Z"} />
          </clipPath>
          <filter id={cabHue} colorInterpolationFilters="sRGB">
            {carrier === "old4" ?
              <feColorMatrix type="matrix"
                values="0 0 1 0 0  0.18 0 0.82 0 0  0.77 0 0.23 0 0  0 0 0 1 0" /> :
              <feColorMatrix type="hueRotate" values={String(hue)} />}
            {carrier === "crew" || carrier === "express" ?
              <feColorMatrix type="saturate" values="0.7" /> : null}
          </filter>
          <filter id={cabBlue} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.4 0 1.4 0 0" />
            <feComponentTransfer><feFuncA type="discrete" tableValues="0 0 1 1" /></feComponentTransfer>
          </filter>
          <mask id={cabMask} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
            x="0" y="0" width="1040" height={canvasHeight}>
            <image href={artwork.src} y={offsetY} width="1040"
              height={imageHeight ?? (portrait ? 874 : 520)}
              preserveAspectRatio="xMidYMid meet" clipPath={`url(#${cabClip})`}
              filter={`url(#${cabBlue})`} />
            {/* Blue reflections are not paint. Keep these materials from the
                original image, in the same normalized plane as the cabin. */}
            <g fill="black" transform={`translate(0 ${offsetY + (portrait ? 234 : 0)})`}
              data-cab-protected-materials>
              <path data-cab-material="side-glass-interior-mirrors"
                d="M922 180 L977 181 L982 188 L990 242 L980 244 L924 231 Q919 229 919 222 L919 185 Q919 181 922 180 Z" />
              <path data-cab-material="windshield-mirror-trim"
                d="M1000 181 L1007 182 L1018 237 L1017 241 L1010 240 Z" />
            </g>
          </mask>
        </>}
      {expandedBackground && <>
        <linearGradient id={`${edgeMask}-gradient`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black" />
          <stop offset="0.06" stopColor="white" />
          <stop offset="0.94" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id={edgeMask} maskUnits="userSpaceOnUse" x="0" y={offsetY} width="1040" height="874">
          <rect x="0" y={offsetY} width="1040" height="874" fill={`url(#${edgeMask}-gradient)`} />
        </mask>
      </>}
      </defs>
      {expandedBackground && <image
        href={imageAsset('compact-art/loading-background-tall-v1.webp')}
        y={offsetY - 604}
        width="1040"
        height="2080"
        preserveAspectRatio="none"
      />}
      <image
        ref={artwork.ref}
        href={artwork.src}
        onLoad={artwork.onLoad}
        onError={artwork.onError}
        y={offsetY}
        width="1040"
        height={imageHeight ?? (portrait ? 874 : 520)}
        preserveAspectRatio="xMidYMid meet"
        mask={expandedBackground ? `url(#${edgeMask})` : undefined}
      />
      {hue !== undefined && <image
        href={artwork.src}
        y={offsetY}
        width="1040"
        height={imageHeight ?? (portrait ? 874 : 520)}
        preserveAspectRatio="xMidYMid meet"
        clipPath={`url(#${cabClip})`}
        mask={`url(#${cabMask})`}
        filter={`url(#${cabHue})`}
        aria-hidden="true"
      />}
      {gift && terminal && artwork.status === "ready" && (<>
        <ellipse data-gift-shadow aria-hidden="true" pointerEvents="none"
          cx={400 - gift.size[0] / 2} cy={terminal.y + offsetY + 122}
          rx={gift.size[0] * .46} ry={Math.min(10, gift.size[0] * .08)}
          fill="#243f55" opacity=".26" style={{ filter: "blur(4px)" }} />
        <svg data-waiting-gift={parcel} x={400 - gift.size[0]} y={terminal.y + offsetY + 126 - gift.size[1]} width={gift.size[0]} height={gift.size[1]} viewBox={`0 0 ${cropWidth} ${cropHeight}`} pointerEvents="none">
          <clipPath id={giftMask}><path d={gift.path} clipRule="evenodd" /></clipPath>
          <image href={gift.source} x={-cropX} y={-cropY} width={parcel === "boat" ? 1369 : 1774} height={parcel === "boat" ? 1149 : 887} clipPath={`url(#${giftMask})`} />
        </svg>
      </>)}
      {artwork.status !== "ready" && (
        <foreignObject x="350" y="365" width="340" height="130">
          <ArtworkLoading
            status={artwork.status}
            onRetry={artwork.retry}
            container={feedbackContainer}
            inline={!feedbackContainer}
          />
        </foreignObject>
      )}
      {(regions ?? (portrait ? portraitCargoSpaces : cargoSpaces)).map((space) => (placement === space.number || focused === space.id) && (
        <rect key={`glow-${space.id}`} className={styles.glow} filter={`url(#${glow})`} x={space.x} y={space.y + offsetY} width={space.width} height={space.height} rx="10" />
      ))}
      {terminal && (autoActive || focused === "auto") && <rect className={styles.glow} filter={`url(#${glow})`} x={terminal.x} y={terminal.y + offsetY} width={terminal.width} height={terminal.height} rx="10" />}
      {(regions ?? (portrait ? portraitCargoSpaces : cargoSpaces)).map((space) => (
        <rect
          key={space.id}
          data-loading-zone={space.id}
          data-active={placement === space.number}
          data-focused={focused === space.id}
          className={styles.space}
          x={space.x}
          y={space.y + offsetY}
          width={space.width}
          height={space.height}
          rx="6"
        />
      ))}
      {terminal && <>
        <TerminalStand x={terminal.x} y={terminal.y + offsetY} />
        <rect
          data-loading-zone="auto"
          data-active={autoActive}
          data-focused={focused === "auto"}
          className={styles.space}
          x={terminal.x}
          y={terminal.y + offsetY}
          width={terminal.width}
          height={terminal.height}
          rx="6"
        />
      </>}
    </svg>
  );
}
