import Image from "next/image";
import { useState } from "react";
import type { Combo } from "./catalogue";
import styles from "./combos.module.css";

type Layer = { src: string; name: string; combo?: Combo };

type SceneProps = {
  combo: Combo;
  linkedRow: string | null;
  preview: Layer | null;
  annotation: string | null;
  annotate: React.Dispatch<React.SetStateAction<string | null>>;
};

// Keep visited photos mounted so interrupted opacity transitions can reverse.
// Unrequested photos are never rendered. A pending layer is inert until decoded.
export function Scene({ combo, preview, linkedRow, annotation, annotate }: SceneProps) {
  const request = preview ?? { src: combo.image, name: combo.alt, combo };
  const [loaded, setLoaded] = useState<Layer[]>([]);
  const [last, setLast] = useState(request.src);
  const ready = loaded.some(layer => layer.src === request.src);
  const layers = ready ? loaded : [...loaded, request];
  // Remember cached selections too, for the next uncached request.
  if (ready && last !== request.src) setLast(request.src);
  const visible = ready ? request.src : last;

  return (
    <div className={styles.picture} aria-busy={!ready}>
      {layers.map(layer => {
        const current = layer.src === request.src;
        return (
          <div key={layer.src} className={styles.layer}
            data-editorial={!!layer.combo} data-visible={layer.src === visible} inert={!current || !ready}>
            <Image src={layer.src} loading="lazy" sizes="(max-width: 760px) 89vw, (max-width: 900px) 87.8vw, (max-width: 1035px) calc(84.8vw - 360px), 50vw" fill
              alt={layer.name} onLoad={event => {
                if (!event.currentTarget.isConnected || !current || ready) return;
                setLoaded(previous => previous.some(item => item.src === layer.src)
                  ? previous : [...previous, layer]);

              }} />
            {current && ready && layer.combo?.products.map(({ slug, name, point: [x, y] }) => {
              const expanded = annotation === slug;
              const clear = () => annotate(active => active === slug ? null : active);
              return (
                <button key={slug} className={styles.spot} type="button"
                  style={{ left: x + "%", top: y + "%" }} data-left={x > 50}
                  data-hotspot={slug} data-linked={!annotation && linkedRow === slug}
                  data-frame-for={"thumb-" + slug} aria-expanded={expanded}
                  aria-label={expanded ? "Close " + name + " label" : "Show " + name}
                  onPointerEnter={event => {
                    if (event.pointerType === "mouse") annotate(slug);
                  }}
                  onPointerLeave={event => {
                    if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) clear();
                  }}
                  onFocus={event => {
                    if (event.currentTarget.matches(":focus-visible")) annotate(slug);
                  }}
                  onBlur={clear}
                  onClick={() => annotate(active => active === slug ? null : slug)}>
                  <span className={styles.marker} aria-hidden="true">+</span>
                  <span className={styles.callout} aria-hidden="true">{name}<span>×</span></span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
