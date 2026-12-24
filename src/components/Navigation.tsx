import Image from "next/image";
import { Icon, type IconName } from "./Icon";
import { Menu } from "./Menu";
import styles from "./Navigation.module.css";

function Control({ name }: { name: IconName }) {
  const label = <span data-frame><Icon name={name} />{name}</span>;
  return name === "shop"
    ? <a href="/shop">{label}</a>
    : <button type="button" aria-disabled="true">{label}</button>;
}

export function Navigation() {
  const categories = (["shop", "drinkware", "living", "accessories"] as const)
    .map(name => <Control key={name} name={name} />);
  return (
    <nav className={styles.nav} aria-label="Main">
      <a href="/#home" aria-label="frmt home">
        <Image data-frame data-logo src="/images/brand/logo.svg" width={48} height={48}
          loading="eager" alt="frmt" />
      </a>
      <div className={styles.categories}>{categories}</div>
      <Menu>{categories}</Menu>
      <div className={styles.tools}>
        <Control name="search" />
        <Control name="bag" />
      </div>
      <div className={styles.rule} aria-hidden="true"><i /></div>
    </nav>
  );
}
