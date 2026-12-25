import Image from "next/image";
import { useState } from "react";
import type { Combo } from "./catalogue";
import styles from "./combos.module.css";

type Layer = { src: string; name: string; combo?: Combo };

type SceneProps = {
  combo: Combo;
  connect: (slug: string) => React.HTMLAttributes<HTMLButtonElement>;
  preview: Layer | null;
  annotation: string | null;
  annotate: (slug: string) => void;
  open: (index: number, trigger: HTMLButtonElement) => void;
};

// Keep visited photos mounted so interrupted opacity transitions can reverse.
// Unrequested photos are never rendered. A pending layer is inert until decoded.
export function Scene({ combo, preview, open, connect, annotation, annotate }: SceneProps) {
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
            <Image src={layer.src} loading="lazy" sizes="(max-width: 760px) 89vw, (max-width: 900px) 87.8vw, (max-width: 1095px) calc(84.8vw - 360px), 52vw" fill
              alt={layer.name} onLoad={event => {
                if (!event.currentTarget.isConnected || !current || ready) return;
                setLoaded(previous => previous.some(item => item.src === layer.src)
                  ? previous : [...previous, layer]);

              }} />
            {layer.combo?.products.map(({ slug, name, point: [x, y] }, index) => (
              <button key={slug} className={styles.spot} {...(current && ready ? connect(slug) : {})}
                style={{ left: x + "%", top: y + "%" }} data-left={x > 50}
                data-hotspot={slug} data-annotated={current && annotation === slug}
                data-frame-for={"thumb-" + slug} aria-label={"Preview " + name}
                onClick={event => {
                  const input = event.nativeEvent;
                  const touch = "pointerType" in input && input.pointerType === "touch";
                  if (touch || (event.detail > 0 && matchMedia("(max-width: 900px)").matches)) {
                    annotate(slug);
                  } else {
                    open(index, event.currentTarget);
                  }
                }}>
                <span aria-hidden="true">+</span>
                <span className={styles.callout}>{name}</span>
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
