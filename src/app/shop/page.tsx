import { connection } from "next/server";
import { products } from "../../catalogue/products";
import { Footer } from "../../components/footer/Footer";
import { Catalogue } from "./Catalogue";

export const metadata = { title: "Shop all objects" };

const lead = ["stoneware-mug", "desk-clock", "facet-tumbler", "desk-organiser",
  "classic-watch", "portable-radio", "canvas-tote", "pivot-desk-lamp"];
const rank = (id: string) => lead.includes(id) ? lead.indexOf(id) : lead.length;
const items = products.map(({ id, name, category, option, sized, variants }) => ({
  id, name, category: category.toLowerCase(), option, sized,
  variants: variants.map(({ sku, value, priceCents }) => ({
    sku, value, priceCents, finish: sized ? "Silver" : value,
  })),
})).sort((a,b) => rank(a.id) - rank(b.id));

export default async function Shop() {
  await connection();
  return <><Catalogue products={items} /><Footer /></>;
}
