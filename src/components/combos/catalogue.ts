import { existsSync } from "node:fs";
import { join } from "node:path";
import catalogue from "../../../catalogue/catalogue.json";

type Scene = {
  description: string;
  placeholder: string;
  // Coordinates in the cropped photo, in catalogue product order.
  points: [number, number][];
};

const scenes: Record<string, Scene> = {
  "morning-ritual": {
    description: "Two everyday essentials for a slow morning.",
    placeholder: "/images/homepage/hero.webp",
    points: [[77, 47], [12, 59]],
  },
  workspace: {
    description: "Two simple tools for a more organised desk.",
    placeholder: "/images/categories/living.webp",
    points: [[21, 65], [46, 65]],
  },
  "daily-essentials": {
    description: "Two pieces in silver for everyday wear.",
    placeholder: "/images/categories/accessories.webp",
    points: [[43, 69], [83, 37]],
  },
};

const colours: Record<string, string> = {
  Natural: "#f2dfc0", Graphite: "#292824", "Burnt Orange": "#ae511f",
  Olive: "#766f3d", Smoke: "#bcb1a5", Clear: "transparent",
  Ivory: "#f2eddb", Stone: "#bcb5a8",
};

function photo(path: string, fallback: string) {
  return existsSync(join(process.cwd(), "public", path)) ? path : fallback;
}

export const combos = catalogue.combos.map(({ name, slug, products, priceCents }) => {
  const scene = scenes[slug];
  return {
    name, slug, priceCents, description: scene.description,
    image: photo(`/images/combos/${slug}.webp`, scene.placeholder),
    products: products.map((id, index) => {
      const item = catalogue.products.find(product => product.slug === id);
      if (!item) throw new Error(`Missing combo product ${id}`);
      return {
        slug: id, name: item.name, priceCents: item.priceCents,
        material: item.materials.join(", "), point: scene.points[index],
        variants: item.variants.map(({ sku, color }) => ({
          sku, color, swatch: colours[color],
          image: photo(`/images/products/${id}/${sku}.webp`, "/" + item.gallery[0].src),
        })),
      };
    }),
  };
});

export type Combo = typeof combos[number];
export type Product = Combo["products"][number];
