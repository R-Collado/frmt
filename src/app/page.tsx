import { HomeIntro } from "../components/HomeIntro";
import Link from "next/link";
import { combos } from "../components/combos/catalogue";
import { BetterTogether } from "../components/combos/BetterTogether";
import { HeroPicture } from "../components/HeroPicture";
import { FeaturedObjects } from "../components/ProductGrid";
import { ShopByCategory } from "../components/ShopByCategory";
import { About } from "../components/about/About";
import { Footer } from "../components/footer/Footer";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <HomeIntro />
      <main id="home" className={styles.content}>
        <section data-hero className={styles.track}>
          <div className={styles.stage}>
            <div className={styles.photo} data-photo>
              <HeroPicture />
            </div>
            <div className={styles.copy}>
              <h1>Everyday objects.</h1>
              <Link data-arrow="diagonal" href="/shop" prefetch={false}>
                <span data-frame>
                  <span className={styles.desktopLabel}>Shop all</span>
                  <span className={styles.mobileLabel}>Shop all</span>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path d="M2 18 18 2M2 2H18V18" />
                  </svg>
                </span>
              </Link>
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
