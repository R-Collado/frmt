import Image from "next/image";
import { FooterShell } from "./FooterShell";
import { Newsletter } from "./Newsletter";
import styles from "./Footer.module.css";

const groups = [
  { title: "Shop", items: ["Tableware", "Living", "Organisation", "Accessories"] },
  { title: "Help", items: ["Shipping", "Returns", "Contact"] },
  { title: "FRMT", items: ["Our story", "Instagram ↗", "Pinterest ↗"] },
];

function BackToTop() {
  return <a href="#home"><span data-frame>Back to top <span aria-hidden="true">↑</span></span></a>;
}

export function Footer() {
  return (
    <FooterShell>
      <div className={styles.upper}>
        <Newsletter />
        <nav className={styles.groups} aria-label="Footer">
          {groups.map(({ title, items }) => {
            const shop = title === "Shop";
            const entries = items.map(item => <li key={item}>{item}</li>);
            return (
              <div key={title}>
                <div className={styles.desktop}>
                  <h2>{shop ? <a href="/shop"><span data-frame>{title}</span></a> : title}</h2>
                  <ul>{entries}</ul>
                </div>
                <details className={styles.disclosure}>
                  <summary>{title}<span aria-hidden="true" /></summary>
                  <ul>
                    {shop && <li><a href="/shop"><span data-frame>Shop all</span></a></li>}
                    {entries}
                  </ul>
                </details>
              </div>
            );
          })}
        </nav>
        <div className={styles.logo}>
          <Image src="/images/brand/logo.svg" width={160} height={160} alt="frmt" />
        </div>
        <div className={styles.signature}>
          <BackToTop />
          <div className={styles.wordmark} role="img" aria-label="frmt" data-wordmark="" />
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© frmt {new Date().getFullYear()}</span>
        <span>Privacy</span>
        <span>Terms</span>
        <BackToTop />
      </div>
    </FooterShell>
  );
}
