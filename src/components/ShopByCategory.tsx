import Image from "next/image";
import styles from "./ShopByCategory.module.css";

const categories = [
  {
    slug: "drinkware",
    label: "Drinkware",
    src: "/images/categories/drinkware.webp",
    width: 576,
    height: 409,
    sizes: "(min-width: 1867px) calc(36.58vw - 23px), 35.33vw",
  },
  {
    slug: "living",
    label: "Living",
    src: "/images/categories/living.webp",
    width: 454,
    height: 590,
    sizes: "(min-width: 1867px) calc(29.27vw - 19px), 28.27vw",
  },
  {
    slug: "accessories",
    label: "Accessories",
    src: "/images/categories/accessories.webp",
    width: 358,
    height: 354,
    sizes: "(min-width: 1867px) calc(21.95vw - 14px), 21.2vw",
  },
];

export function ShopByCategory() {
  return (
    <section className={styles.section} aria-labelledby="category-title">
      <h2 className="shopping-heading" id="category-title">Shop by category</h2>
      <div className={styles.grid}>
        {categories.map(({ slug, label, src, width, height, sizes }) => (
          <button key={slug} type="button" className={styles.item} aria-disabled="true">
            <span className={styles.photo} data-frame>
              <Image src={src} width={width} height={height} alt="" loading="lazy"
                sizes={`(max-width: 760px) ${slug === "drinkware" ? "89vw" : "calc(44.5vw - clamp(5px, 1.3vw, 7px))"}, ${sizes}`} />
            </span>
            <span className={styles.label}>
              {label}
              <svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 10h25M17 1l9 9-9 9" />
              </svg>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
