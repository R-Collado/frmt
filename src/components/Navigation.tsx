import Image from "next/image";
import { getProduct } from "../catalogue/products";
import { Icon, type IconName } from "./Icon";
import { Menu } from "./Menu";
import styles from "./Navigation.module.css";
import mobile from "./Menu.module.css";

function Control({ name }: { name: IconName }) {
  const label = <span><Icon name={name} />{name}</span>;
  return name === "shop"
    ? <a href="/shop">{label}</a>
    : <button type="button" aria-label={name} aria-disabled="true">{label}</button>;
}

const rows = [
  { title: "Shop all", image: getProduct("stoneware-mug").defaultVariant.gallery.main.src, href: "/shop" },
  { title: "Living", image: getProduct("desk-clock").defaultVariant.gallery.main.src },
  { title: "Accessories", image: getProduct("edge-ring").defaultVariant.gallery.main.src },
  { title: "About", href: "/#about-title" },
];

export function Navigation() {
  const panel = (
    <nav className={mobile.links} aria-label="Mobile">
      {rows.map(({ title, image, href }) => {
        const content = <>
          {image && (
            <Image data-menu-thumb="" data-frame src={image}
              width={72} height={72} sizes="(max-width: 430px) 16vw, 72px" alt="" />
          )}
          <span>{title}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M2 22 22 2M3 2h19v19" />
          </svg>
        </>;
        return href
          ? <a data-menu-row="" className={mobile.row} key={title} href={href}>{content}</a>
          : <div data-menu-row="" className={mobile.row} key={title} data-unavailable="">{content}</div>;
      })}
      <div className={mobile.secondary}>
        <span>Contact</span>
        <span aria-label="Planned languages">EN / ES / JA</span>
      </div>
    </nav>
  );

  return (
    <Menu panel={panel}>
      <a className={styles.brand} href="/#home" aria-label="frmt home">
        <Image data-logo src="/images/brand/logo.svg" width={48} height={48}
          loading="eager" alt="frmt" />
      </a>
      <div className={styles.categories}>
        {(["shop", "tableware", "living", "accessories"] as const)
          .map(name => <Control key={name} name={name} />)}
      </div>
      <div className={styles.tools}>
        <Control name="search" />
        <Control name="bag" />
      </div>
      <div className={styles.rule} aria-hidden="true"><i /></div>
    </Menu>
  );
}
