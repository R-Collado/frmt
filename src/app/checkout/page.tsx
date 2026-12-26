import { items } from "../shop/items";
import { Checkout } from "./Checkout";
import { Header } from "./Shared";
import s from "./checkout.module.css";

export const metadata = { title: "Demo checkout", robots: { index: false, follow: false } };

export default function Page() {
  return <main className={s.shell} data-lenis-prevent="">
    <Header />
    <Checkout items={items} />
  </main>;
}
