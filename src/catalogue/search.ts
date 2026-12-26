type Option = { finish: string; sku: string; priceCents: number };
export type SearchItem = {
  id: string; name: string; category: string; sized: boolean; variants: Option[];
};

const keywords: Record<string, string> = {
  "stoneware-mug": "cup ceramic coffee tea pottery",
  "stackable-cup": "mug coffee tea",
  "ribbed-glass": "tumbler fluted drinkware",
  "facet-tumbler": "glass drinkware",
  "step-tumbler": "glass drinkware",
  "glass-carafe": "pitcher jug oak",
  "travel-tumbler": "travel mug cup coffee",
  "desk-clock": "timepiece",
  "digital-alarm-clock": "bedside clock",
  "portable-radio": "music audio",
  "desk-organiser": "organizer stationery storage",
  "catchall-tray": "wood wooden storage",
  "folding-crate": "storage box",
  "drawer-unit": "storage drawers",
  "stationery-case": "pencil pen storage",
  "classic-watch": "wristwatch timepiece",
  "digital-watch": "wristwatch timepiece",
  "edge-ring": "jewellery jewelry",
  "box-chain": "necklace jewellery jewelry",
  "curb-bracelet": "jewellery jewelry",
  "canvas-tote": "bag shopper",
};

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

function singular(word: string) {
  if (word.endsWith("ies")) return word.slice(0,-3) + "y";
  if (/(ches|sses|xes)$/.test(word)) return word.slice(0,-2);
  return word.length > 3 && !word.endsWith("ss") ? word.replace(/s$/, "") : word;
}

export function search<P extends SearchItem>(
  items: P[], query: string, eligible: (v: P["variants"][number]) => boolean = () => true,
) {
  const phrase = normalize(query);
  const words = phrase.split(" ").map(singular);
  if (query && !phrase) return [];
  return items.flatMap(product => {
    const variants: P["variants"][number][] = product.variants;
    if (!phrase) {
      const variant = variants.find(eligible);
      return variant ? [{ product, variant, rank: 0 }] : [];
    }
    const name = normalize(product.name);
    const extra = [product.category, keywords[product.id], name.includes("lamp") ? "light lighting" : "",
      product.category === "tableware" ? "drinkware" : ""].join(" ");
    const terms = words.filter(w => !name.includes(w) && !extra.includes(w));
    const variant = variants.find(v => eligible(v) &&
      terms.every(w => normalize(v.finish).includes(w)));
    if (!variant) return [];
    const rank = name === phrase ? 0 : name.startsWith(phrase) ? 1 :
      words.every(w => name.includes(w)) ? 2 : 3;
    return [{ product, variant, rank }];
  }).sort((a,b) => a.rank - b.rank);
}

const defaults = ["Lamp", "Glass", "Watch"];
const featured = ["stoneware-mug", "desk-clock", "canvas-tote"];

export function suggestions(items: SearchItem[], query: string) {
  const words = [...new Set(normalize(query).split(" "))].filter(w => w.length >= 3);
  const related = words.map(word => ({ word, hits: search(items, word) }))
    .filter(group => group.hits.length).sort((a,b) => b.word.length - a.word.length);
  const products = related[0]?.hits.slice(0,3) ?? [];
  for (const id of featured) {
    if (products.length >= 3) break;
    const product = items.find(p => p.id === id);
    if (product && !products.some(hit => hit.product === product)) {
      products.push({ product, variant: product.variants[0], rank: 0 });
    }
  }
  return {
    products,
    terms: related.length ? related.slice(0,3).map(({word}) => word[0].toUpperCase()+word.slice(1)) : defaults,
    category: related[0]?.hits[0].product.category,
  };
}
