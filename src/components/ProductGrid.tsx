import Image from "next/image";
import catalogue from "../../catalogue/catalogue.json";
import { QuickView } from "./QuickView";
import styles from "./ProductGrid.module.css";

const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: catalogue.currency,
  minimumFractionDigits: 0,
});

export function ProductGrid({ featured = false }: { featured?: boolean }) {
  const products = catalogue.products.filter(product => !featured || product.featured);

  return (
    <ul className={styles.grid}>
      {products.map(({ slug, name, gallery, priceCents, description, materials, variants }, index) => {
        const image = gallery[0];
        const price = euros.format(priceCents / 100);
        return (
          <li key={slug}>
            <QuickView
              name={name}
              details={
                <>
                  <p>{price}</p>
                  <p>{description}</p>
                  <p>{materials.join(", ")}</p>
                  <p>Colours — {variants.map(variant => variant.color).join(", ")}</p>
                </>
              }
            >
              <span className={styles.photo} data-frame>
                <Image src={"/" + image.src} alt={image.alt} fill
                  loading={!featured && index < 3 ? "eager" : "lazy"}
                  sizes="(max-width: 760px) calc(44.5vw - 6px), (min-width: 1867px) calc(29.27vw - 19px), 28.27vw" />
                <span className={styles.plus} aria-hidden="true" />
              </span>
              <span className={styles.caption}>
                <span>{name}</span>
                <span>{price}</span>
              </span>
            </QuickView>
          </li>
        );
      })}
    </ul>
  );
}

export function FeaturedObjects() {
  return (
    <section className={styles.featured} aria-labelledby="featured-title">
      <div className={styles.heading}>
        <h2 className="shopping-heading" id="featured-title">Featured objects</h2>
        <a href="/shop"><span data-frame>View all
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M2 18 18 2M2 2H18V18" />
          </svg></span></a>
      </div>
      <ProductGrid featured />
    </section>
  );
}
