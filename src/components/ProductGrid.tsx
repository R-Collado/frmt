import Link from "next/link";
import { FeaturedPhoto } from "./Photography";
import { products } from "../catalogue/products";
import { items } from "../app/shop/items";
import { FeaturedRow } from "./FeaturedRow";
import { QuickView } from "./QuickView";
import { euros } from "../catalogue/price";
import styles from "./ProductGrid.module.css";

export function ProductGrid({ featured = false }: { featured?: boolean }) {
  const visible = featured ? products.filter(product => product.featured) : products;

  const mobileSize = featured ? "min(41vw, 15rem)" : "calc(44.5vw - 6px)";
  const cards = visible.map(({ id, name, defaultVariant }) => {
    const image = defaultVariant.gallery.main;
    const price = euros(defaultVariant.priceCents);
    return (
      <li key={id}>
        <QuickView product={items.find(item => item.id === id)!}>
          <span className={styles.photo} data-frame>
            <FeaturedPhoto src={image.src} alt={image.alt} secondary={defaultVariant.gallery.lifestyle.src}
              sizes={`(max-width: 760px) ${mobileSize}, (min-width: 1867px) calc(29.27vw - 19px), 28.27vw`} />
            <span className={styles.plus} aria-hidden="true" />
          </span>
          <span className={styles.caption}>
            <span>{name}</span>
            <span>{price}</span>
          </span>
        </QuickView>
      </li>
    );
  });
  return featured ? <FeaturedRow>{cards}</FeaturedRow> : <ul className={styles.grid}>{cards}</ul>;
}

export function FeaturedObjects() {
  return (
    <section className={styles.featured} aria-labelledby="featured-title">
      <div className={styles.heading}>
        <h2 className="shopping-heading" id="featured-title">Featured objects</h2>
        <Link data-arrow="diagonal" href="/shop" prefetch={false}><span data-frame>View all
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M2 18 18 2M2 2H18V18" />
          </svg></span></Link>
      </div>
      <ProductGrid featured />
    </section>
  );
}
