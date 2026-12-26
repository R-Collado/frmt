import { items } from "../../shop/items";
import { Confirmation } from "./Confirmation";

export const metadata = { title: "Demo order confirmation", robots: { index: false, follow: false } };

export default function Page() {
  return <Confirmation items={items} />;
}
