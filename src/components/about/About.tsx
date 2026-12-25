import Image from "next/image";
import { AboutReveal } from "./AboutReveal";
import styles from "./About.module.css";

const sizes = "(max-width: 760px) calc(44.5vw - 6px), (min-width: 1867px) calc(29.27vw - 19px), 28.27vw";

export function About() {
  return (
    <AboutReveal>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>About frmt</p>
        <h2 id="about-title">
          <span>Objects</span>{" "}<span>worth</span>{" "}<span>keeping.</span>
        </h2>
        <p className={styles.description}>
          We choose the things you reach for every day. A favourite mug, a familiar
          watch, a glass that feels right in your hand.
        </p>
      </div>
      <div className={styles.bedside}>
        <Image src="/images/about/bedside.webp" fill sizes={sizes} loading="lazy"
          alt="A cream clock and an open book on a sunlit bedside table." />
      </div>
      <div className={styles.watch}>
        <Image src="/images/about/watch.webp" fill sizes={sizes} loading="lazy"
          alt="A person adjusting a denim cuff beside a silver wristwatch." />
      </div>
    </AboutReveal>
  );
}
