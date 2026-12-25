import Image from "next/image";
import { Newsletter } from "./Newsletter";
import styles from "./Footer.module.css";

const groups = [
  { title: "Shop", items: ["Drinkware", "Living", "Accessories"] },
  { title: "Help", items: ["Shipping", "Returns", "Contact"] },
  { title: "frmt", items: ["Our story", "Instagram ↗", "Pinterest ↗"] },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.upper}>
        <Newsletter />
        <div className={styles.groups}>
          {groups.map(({ title, items }) => (
            <div key={title}>
              <h2>{title === "Shop" ? <a href="/shop"><span data-frame>{title}</span></a> : title}</h2>
              <ul>
                {items.map(item => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.logo}>
          <Image src="/images/brand/logo.svg" width={160} height={160} alt="frmt" />
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© frmt {new Date().getFullYear()}</span>
        <span>Privacy</span>
        <span>Terms</span>
        <a href="#home"><span data-frame>Back to top <span aria-hidden="true">↑</span></span></a>
      </div>
    </footer>
  );
}
