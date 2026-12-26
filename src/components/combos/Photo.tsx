import Image from "next/image";
import { useState } from "react";
import styles from "./combos.module.css";

// Keep the last loaded image underneath until the incoming image is ready.
export function Photo({ src }: { src: string }) {
  const [base, setBase] = useState(src);
  const sizes = "(max-width: 900px) clamp(52px, 15.5vw, 72px), clamp(80px, 7.65vw, 120px)";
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
