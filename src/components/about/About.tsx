import Image from "next/image";
import { AboutReveal } from "./AboutReveal";
import styles from "./About.module.css";

const sizes = "(max-width: 760px) calc(44.5vw - clamp(4px, 1.2vw, 6px)), (min-width: 1867px) calc(29.27vw - 19px), 28.27vw";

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
      <div className={styles.studio}>
        <Image src="/images/editorial/about/studio.webp" fill sizes={sizes} loading="lazy"
          alt="Sunlight falls across a red stool and wooden studio shelves lined with ceramics and amber glassware." />
      </div>
      <div className={styles.selection}>
        <Image src="/images/editorial/about/selection.webp" fill sizes={sizes} loading="lazy"
          alt="A person turns a speckled stoneware mug in both hands over a wooden workbench." />
      </div>
    </AboutReveal>
  );
}
