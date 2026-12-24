import { ProductGrid } from "../../components/ProductGrid";
import styles from "../../components/ProductGrid.module.css";

export const metadata = { title: "Shop all objects" };

export default function Shop() {
  return (
    <main className={styles.collection}>
      <div className={styles.heading}><h1>All objects</h1></div>
      <ProductGrid />
    </main>
  );
}
