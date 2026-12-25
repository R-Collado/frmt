import Image from "next/image";
import Link from "next/link";
import styles from "./ShopByCategory.module.css";

const categories = [
  { slug: "tableware", label: "Tableware", focus: "50% 46%" },
  { slug: "living", label: "Living", focus: "37% 50%" },
  { slug: "organisation", label: "Organisation", focus: "50% 32%" },
  { slug: "accessories", label: "Accessories", focus: "45% 50%" },
];

const sizes = "(max-width: 760px) calc(44.5vw - clamp(5px, 1.3vw, 7px)), (max-width: 930px) 43.2vw, (min-width: 1867px) calc(21.95vw - 21px), 20.83vw";

export function ShopByCategory() {
  return (
    <section className={styles.section} aria-labelledby="category-title">
      <h2 className="shopping-heading" id="category-title">Shop by category</h2>
      <div className={styles.grid}>
        {categories.map(({ slug, label, focus }) => (
          <Link key={slug} href={`/shop?category=${slug}`} prefetch={false} className={styles.item}>
            <span className={styles.photo} data-frame>
              <Image src={`/images/editorial/categories/${slug}.webp`} fill alt=""
                loading="lazy" sizes={sizes} style={{ objectPosition: focus }} />
            </span>
            <span className={styles.label}>
              {label}
              <svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 10h25M17 1l9 9-9 9" />
              </svg>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
