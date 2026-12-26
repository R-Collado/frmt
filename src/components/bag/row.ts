import type { Product, Variant } from "../../app/shop/listing";
import type { Line } from "../combos/bag";

export type Row = Line & { product: Product; variant: Variant };
export const label = ({product, variant}: Row) => variant.finish +
  (product.sized ? " / " + product.option + " " + variant.value : "");
