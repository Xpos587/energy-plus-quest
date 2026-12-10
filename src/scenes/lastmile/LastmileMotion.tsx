import { useEffect, type CSSProperties } from "react";
import { useArtworkLoading } from "../../components/useArtworkLoading";
import { imageAsset } from "../../game/imageAssets";
import { lastmileChoiceArtwork } from "./expandedArtwork";
import styles from "./LastmileMotion.module.css";

type Box = { x: number; y: number; w: number; h: number };
type Sprite = Box & { image: string };
type Motion = Record<"floes" | "barge" | "rover" | "pipe-carrier", Sprite> & {
  rotor: Sprite & { frames: number };
};

/** Pixel-matched map layers stay still; only the helicopter's rotor animates. */
export function LastmileMotion() {
  const {
    width,
    height,
    motion,
  }: { width: number; height: number; motion?: Motion } =
    lastmileChoiceArtwork;
  if (!motion) return null;
  const place = ({ x, y, w, h }: Box): CSSProperties => ({
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
    width: `${(w / width) * 100}%`,
    height: `${(h / height) * 100}%`,
  });
  const sprite = (id: "floes" | "barge" | "rover" | "pipe-carrier") => (
    <SpriteImage source={imageAsset(motion[id].image)} style={place(motion[id])} />
  );
  return (
    <div
      className={styles.motion}
      aria-hidden="true"
      data-lastmile-motion
    >
      {sprite("floes")}
      {sprite("barge")}
      {sprite("rover")}
      {sprite("pipe-carrier")}
      <div className={styles.rotor} style={place(motion.rotor)}>
        <SpriteImage
          source={imageAsset(motion.rotor.image)}
          style={{ width: `${motion.rotor.frames * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Teo 10.12: a failed sprite showed Chrome's broken-image icon flickering with the rotor steps.
 * Decorative layers stay hidden until decoded and retry once; the plate underneath remains. */
function SpriteImage({ source, style }: { source: string; style: CSSProperties }) {
  const { ref, src, status, onLoad, onError, retry } = useArtworkLoading(source);
  const retried = src.includes("artwork-retry");
  useEffect(() => {
    if (status === "error" && !retried) retry();
  }, [status, retried, retry]);
  return (
    <img
      ref={ref}
      src={src}
      style={status === "ready" ? style : { ...style, visibility: "hidden" }}
      onLoad={onLoad}
      onError={onError}
      alt=""
      draggable={false}
    />
  );
}
