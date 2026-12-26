import { getProduct, recommendations } from "../../catalogue/products";

const colours: Record<string, string> = {
  Natural: "#f2dfc0", Graphite: "#292824", "Burnt orange": "#ae511f",
  Smoke: "#bcb1a5", Clear: "transparent", Ivory: "#f2eddb",
  Sage: "#a6ae96", Black: "#181818",
};

// The three existing editorial photographs each have two hotspot positions.
// Keep the full three-SKU photography briefs separate from the shoppable pairs.
function pair(name: string, ids: [string, string], points: [[number, number], [number, number]]) {
  const set = recommendations.find(item => item.name === name);
  if (!set) throw new Error(`Unknown combination: ${name}`);
  return ids.map((slug, index) => {
    const product = getProduct(slug);
    const photo = set.items.find(item => item.product.id === slug);
    const initial = photo?.sku ?? product.defaultVariant.sku;
    return {
      slug, name: product.name, option: product.option, sized: product.sized,
      point: points[index],
      defaultIndex: product.variants.findIndex(item => item.sku === initial),
      variants: product.variants.map(({ sku, value, priceCents, gallery }) => ({
        sku, color: value, priceCents, swatch: colours[value],
        image: gallery.main.src, alt: gallery.main.alt,
      })),
    };
  });
}

export const combos = [
  {
    slug: "morning-ritual", name: "Morning Ritual",
    description: "Two everyday essentials for a slow morning.",
    image: "/images/combos/morning-ritual.webp",
    alt: "A natural stoneware mug of coffee and a clear ribbed glass in sunlight on a dark walnut table.",
    products: pair("Slow mornings", ["stoneware-mug", "ribbed-glass"], [[35, 62], [70, 43]]),
  },
  {
    slug: "workspace", name: "Workspace",
    description: "Two simple tools for a more organised desk.",
    image: "/images/combos/workspace.webp",
    alt: "Someone sketches beside an ivory desk organiser filled with pencils and a graphite desk clock.",
    products: pair("A clearer desk", ["desk-clock", "desk-organiser"], [[69, 57], [35, 60]]),
  },
  {
    slug: "daily-essentials", name: "Daily Essentials",
    description: "Two pieces in silver for everyday wear.",
    image: "/images/combos/daily-essentials.webp",
    alt: "A hand wearing a brushed silver ring rests on a light denim sleeve, with a black-dial silver watch just above the cuff.",
    products: pair("Everyday silver", ["classic-watch", "edge-ring"], [[34, 58], [70, 39]]),
  },
];

export type Combo = typeof combos[number];
export type Product = Combo["products"][number];
