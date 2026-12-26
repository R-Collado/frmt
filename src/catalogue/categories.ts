export const categories = [
  { slug: "tableware", label: "Tableware", focus: "50% 46%" },
  { slug: "living", label: "Living", focus: "37% 50%" },
  { slug: "organisation", label: "Organisation", focus: "50% 32%" },
  { slug: "accessories", label: "Accessories", focus: "45% 50%" },
] as const;

export function categoryHref(slug: typeof categories[number]["slug"]) {
  return `/shop?category=${slug}`;
}
