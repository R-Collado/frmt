import Image from "next/image";
import { useState } from "react";
import styles from "./combos.module.css";

// Keep the last loaded image underneath until the incoming image is ready.
export function Photo({ src, thumbnail = false }: { src: string; thumbnail?: boolean }) {
  const [base, setBase] = useState(src);
  const sizes = thumbnail
    ? "(max-width: 900px) 23vw, 8vw"
    : "(max-width: 900px) 89vw, 52vw";
  return (
    <>
      <Image src={base} sizes={sizes} fill alt="" />
      {base !== src && (
        <Image key={src} src={src} sizes={sizes} fill alt=""
          className={styles.incoming}
          onLoad={event => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) setBase(src);
            else event.currentTarget.dataset.ready = "true";
          }}
          onAnimationEnd={() => setBase(src)} />
      )}
    </>
  );
}
