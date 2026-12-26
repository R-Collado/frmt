import Image from "next/image";
import Link from "next/link";
import { categories, categoryHref } from "../../catalogue/categories";
import { FooterShell } from "./FooterShell";
import { Newsletter } from "./Newsletter";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <FooterShell>
      <div className={styles.upper}>
        <Newsletter />
        <nav className={styles.groups} aria-label="Footer">
          <div>
            <h2><Link href="/shop" prefetch={false}>Shop</Link></h2>
            <ul>
              {categories.map(({ slug, label }) => (
                <li key={slug}><Link href={categoryHref(slug)} prefetch={false}>{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Help</h2>
            <ul>
              <li>Shipping</li>
              <li>Returns</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <h2>FRMT</h2>
            <ul>
              <li>Our story</li>
              <li>Instagram</li>
              <li>Pinterest</li>
            </ul>
          </div>
        </nav>
        <div className={styles.logo} data-wordmark="">
          <Image src="/images/brand/logo.svg" width={160} height={160} alt="frmt" />
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© frmt {new Date().getFullYear()}</span>
        <span>Privacy</span>
        <span>Terms</span>
        <a href="#home">
          <span data-frame>Back to top
            <svg aria-hidden="true" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M8 19V1M1 8l7-7 7 7" />
            </svg>
          </span>
        </a>
      </div>
    </FooterShell>
  );
}
