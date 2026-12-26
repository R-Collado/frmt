import Image from "next/image";
import Link from "next/link";
import { categories, categoryHref } from "../catalogue/categories";
import { getProduct } from "../catalogue/products";
import { Icon } from "./Icon";
import { Menu } from "./Menu";
import styles from "./Navigation.module.css";
import mobile from "./Menu.module.css";

function thumbnail(id: string, finish: string) {
  const variant = getProduct(id).variants.find(item => item.value === finish);
  if (!variant) throw new Error(`Missing menu variant: ${id} / ${finish}`);
  return variant.gallery.main.src;
}

const thumbnails = {
  shop: thumbnail("stoneware-mug", "Natural"),
  tableware: thumbnail("facet-tumbler", "Amber"),
  living: thumbnail("desk-clock", "Ivory"),
  organisation: thumbnail("desk-organiser", "Ivory"),
  accessories: thumbnail("classic-watch", "Black"),
};

const shopping = [
  { slug: "shop", label: "Shop all", href: "/shop" },
  ...categories.map(({ slug, label }) => ({ slug, label, href: categoryHref(slug) })),
] as const;

const rows = [
  ...shopping.map(item => ({ ...item, image: thumbnails[item.slug] })),
  { label: "About", href: "/#about-title", image: null },
];

function Control({ name }: { name: "search" | "bag" }) {
  return (
    <button type="button" aria-label={name} aria-disabled="true">
      <span><Icon name={name} />{name}</span>
    </button>
  );
}

export function Navigation() {
  const panel = (
    <nav className={mobile.links} aria-label="Mobile">
      {rows.map(({ label, image, href }) => (
        <Link key={href} href={href} prefetch={false} data-menu-row="" className={mobile.row}>
          {image && (
            <Image data-menu-thumb="" data-frame src={image} alt=""
              width={64} height={64} sizes="clamp(44px, min(13.2vw, 6.2svh), 64px)" />
          )}
          <span data-frame={image ? undefined : ""}>{label}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M2 22 22 2M3 2h19v19" />
          </svg>
        </Link>
      ))}
      <div className={mobile.secondary}>
        <span>Contact</span>
        <span role="group" aria-label="Planned languages">EN / ES / JA</span>
      </div>
    </nav>
  );

  return (
    <Menu panel={panel}>
      <Link className={styles.brand} href="/#home" aria-label="frmt home">
        <Image data-logo src="/images/brand/logo.svg" width={48} height={48}
          loading="eager" alt="frmt" />
      </Link>
      <div className={styles.categories}>
        {shopping.map(({ slug, label, href }) => (
          <Link key={slug} href={href} prefetch={false}>
            <span><Icon name={slug} />{slug === "shop" ? "Shop" : label}</span>
          </Link>
        ))}
      </div>
      <div className={styles.tools}>
        <Control name="search" />
        <Control name="bag" />
      </div>
      <div className={styles.rule} aria-hidden="true"><i /></div>
    </Menu>
  );
}
