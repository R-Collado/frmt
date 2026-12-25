import { combos } from "../components/combos/catalogue";
import { BetterTogether } from "../components/combos/BetterTogether";
import Image from "next/image";
import { FeaturedObjects } from "../components/ProductGrid";
import { ShopByCategory } from "../components/ShopByCategory";
import { About } from "../components/about/About";
import { Footer } from "../components/footer/Footer";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <main id="home" className={styles.content}>
        <section data-hero className={styles.track}>
          <div className={styles.stage}>
            <div className={styles.photo} data-photo>
              <Image src="/images/homepage/hero.webp" fill sizes="100vw" loading="eager"
                fetchPriority="high" alt="A hand lifts a stoneware mug beside an olive glass on a sunlit windowsill" />
            </div>
            <div className={styles.copy}>
              <h1>Everyday objects.</h1>
              <a href="/shop">
                <span data-frame>
                  <span className={styles.desktopLabel}>Shop collection</span>
                  <span className={styles.mobileLabel}>Shop all</span>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path d="M2 18 18 2M2 2H18V18" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </section>
        <FeaturedObjects />
        <ShopByCategory />
        <BetterTogether combos={combos} />
        <About />
      </main>
      <Footer />
    </>
  );
}
