import { products } from "../../catalogue/products";

export const items = products.map(({ id, name, category, option, sized, variants }) => ({
  id, name, category: category.toLowerCase(), option, sized,
  variants: variants.map(({ sku, value, priceCents }) => ({
    sku, value, priceCents, finish: sized ? "Silver" : value,
  })),
}));
