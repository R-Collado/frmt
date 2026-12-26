import { connection } from "next/server";
import { items } from "./items";
import { Footer } from "../../components/footer/Footer";
import { Catalogue } from "./Catalogue";

export const metadata = { title: "Shop all objects" };

export default async function Shop() {
  await connection();
  return <><Catalogue products={items} /><Footer /></>;
}
