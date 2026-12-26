import Image from "next/image";
import { AboutReveal } from "./AboutReveal";
import styles from "./About.module.css";

const sizes = "(max-width: 760px) calc(44.5vw - clamp(5px, 1.54vw, 7px)), 27.17vw";

export function About() {
  return (
    <AboutReveal>
      <div className={styles.copy}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>About frmt</p>
          <h2 id="about-title">Objects worth keeping.</h2>
        </div>
        <div className={styles.story}>
          <p className={styles.description}>
            We choose the things you reach for every day. A favourite mug, a familiar
            watch, a glass that feels right in your hand.
          </p>
          <a className={styles.link} role="link" aria-disabled="true" tabIndex={0}>
            <span data-frame>Discover our story
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2 18 18 2M2 2H18V18" />
              </svg>
            </span>
          </a>
        </div>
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
