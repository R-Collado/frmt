import catalogue from "../../frmt-catalogue.json";
import { gallery } from "./gallery";

function visual(slug: string, name: string, finish: string) {
  const paths = gallery(slug, finish.toLowerCase().replaceAll(" ", "-"));
  const subject = `${name} in ${finish}`;
  return {
    main: { src: paths.main, alt: subject },
    detail: { src: paths.detail, alt: `Close-up of ${subject}` },
    lifestyle: { src: paths.lifestyle, alt: `${subject} in context` },
  };
}

export const products = catalogue.products.map(product => {
  const sized = product.option === "EU size" || product.option === "Length";
  const silver = sized ? visual(product.id, product.name, "Silver") : null;
  const variants = product.variants.map(variant => ({
    ...variant,
    gallery: silver ?? visual(product.id, product.name, variant.value),
  }));
  // The source lists options in display order and has no separate default field.
  return { ...product, variants, defaultVariant: variants[0], sized };
});

export function getProduct(id: string) {
  const product = products.find(item => item.id === id);
  if (!product) throw new Error(`Unknown product: ${id}`);
  return product;
}

export const recommendations = catalogue.betterTogether.map(set => ({
  ...set,
  items: set.photoSkus.map(sku => {
    const product = products.find(item => item.variants.some(variant => variant.sku === sku));
    if (!product) throw new Error(`Unknown recommendation SKU: ${sku}`);
    return { product, sku };
  }),
}));
