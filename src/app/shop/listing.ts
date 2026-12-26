import { search } from "../../catalogue/search";
import { categories } from "../../catalogue/categories";
import { euros } from "../../catalogue/price";

export type Variant = { sku: string; value: string; finish: string; priceCents: number };
export type Product = { id: string; name: string; category: string; option: string; sized: boolean; variants: Variant[] };
export const swatches: Record<string, string> = {
  Natural: "#e5d2b5", Ivory: "#eee8d7", Sage: "#a6ae96", Graphite: "#393834",
  "Burnt orange": "#ae511f", Amber: "#b06a2a", Clear: "transparent", Smoke: "#8e8982",
  Frost: "#deded9", Sand: "#d8c6a9", Olive: "#80805b", Walnut: "#74432a", Oak: "#c79660",
  "Ice blue": "#b6c8cf", Black: "#181818", Silver: "#c5c5c4", "Brushed silver": "#aaaead",
};
export const orders = [
  ["featured", "Featured"], ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"], ["name", "Name: A–Z"],
] as const;
export type Query = { q: string; category: string[]; finish: string[]; min: string; max: string; sort: string };
export const empty: Query = { q: "", category: [], finish: [], min: "", max: "", sort: "featured" };
export const slug = (value: string) => value.toLowerCase().replaceAll(" ", "-");
export const label = (id: string) => categories.find(c => c.slug === id)?.label;
export const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter(item => item !== value) : [...list, value];

export function cents(text: string) {
  return /^\d{1,9}([.,]\d{1,2})?$/.test(text) ? Math.round(Number(text.replace(",", ".")) * 100) : NaN;
}
export function problem(q: Query) {
  if ([q.min, q.max].some(v => v && !Number.isFinite(cents(v)))) return "Enter a non-negative price with up to two decimals.";
  if (q.min && q.max && cents(q.min) > cents(q.max)) return "Minimum price exceeds maximum price.";
}
export function parse(params: URLSearchParams) {
  const values = (key: string) => params.getAll(key).flatMap(v => v.split(","));
  const bound = (key: string) => {
    const n = cents(params.get(key) ?? "");
    return Number.isFinite(n) ? String(n / 100) : "";
  };
  const query = {
    q: params.get("q")?.trim() ?? "",
    category: categories.map(c => c.slug).filter(id => values("category").includes(id)),
    finish: Object.keys(swatches).filter(name => values("finish").includes(slug(name))),
    min: bound("min"), max: bound("max"),
    sort: orders.find(([key]) => key === params.get("sort"))?.[0] ?? empty.sort,
  };
  if (problem(query)) query.min = query.max = "";
  return query;
}
export function serialize(q: Query, url: URL) {
  const params = url.searchParams;
  for (const key of Object.keys(empty)) params.delete(key);
  if (q.q) params.set("q", q.q);
  for (const category of q.category) params.append("category", category);
  for (const finish of q.finish) params.append("finish", slug(finish));
  for (const key of ["min", "max"] as const) if (q[key]) params.set(key, String(cents(q[key]) / 100));
  if (q.sort !== empty.sort) params.set("sort", q.sort);
  return url.href;
}

export function priceText(q: Query) {
  if (q.min && q.max) return euros(cents(q.min)) + "–" + euros(cents(q.max)).slice(1);
  return q.max ? "Up to " + euros(cents(q.max)) : "From " + euros(cents(q.min));
}
export function tags(q: Query) {
  return [
    ...q.category.map(id => ({ text: label(id), next: { ...q, category: toggle(q.category, id) } })),
    ...q.finish.map(text => ({ text, next: { ...q, finish: toggle(q.finish, text) } })),
    ...q.min || q.max ? [{ text: priceText(q), next: { ...q, min: "", max: "" } }] : [],
  ];
}
const lead = ["stoneware-mug", "desk-clock", "facet-tumbler", "desk-organiser",
  "classic-watch", "portable-radio", "canvas-tote", "pivot-desk-lamp"];
const rank = (id: string) => lead.includes(id) ? lead.indexOf(id) : lead.length;

export function listing(products: Product[], q: Query) {
  const low = cents(q.min || "0"), high = q.max ? cents(q.max) : Infinity;
  const subset = products.filter(p => !q.category.length || q.category.includes(p.category));
  const matches = search(subset, q.q, v => (!q.finish.length || q.finish.includes(v.finish)) &&
    v.priceCents >= low && v.priceCents <= high);
  if (!q.q) matches.sort((a,b) => rank(a.product.id) - rank(b.product.id));
  if (q.sort === "name") matches.sort((a,b) => a.product.name.localeCompare(b.product.name, "en"));
  if (q.sort.startsWith("price-")) matches.sort((a,b) =>
    (a.variant.priceCents - b.variant.priceCents) * (q.sort === "price-asc" ? 1 : -1));
  return matches;
}

// Consider single relaxations first, then pairs. Never silently change the query.
export function alternatives(products: Product[], q: Query) {
  const groups = [
    { active: q.category.length, clear: { category: [] }, effect: "across categories" },
    { active: q.min || q.max, clear: { min: "", max: "" }, effect: "at any price" },
    { active: q.finish.length, clear: { finish: [] }, effect: "in any finish" },
  ].filter(g => g.active);
  const choices = [...groups.map(g => [g]), ...groups.flatMap((g,i) => groups.slice(i+1).map(h => [g,h]))];
  const seen = new Set<string>();
  return choices.flatMap(group => {
    const next = group.reduce((state, g) => ({ ...state, ...g.clear }), q);
    const results = listing(products, next);
    const key = results.map(r => r.product.id).join(",");
    if (!results.length || seen.has(key) || (!q.q && !tags(next).length)) return [];
    seen.add(key);
    const title = !tags(next).length ? "Keep “" + q.q + "”" : !next.min && next.max && !next.category.length && !next.finish.length
      ? "Keep the " + euros(cents(next.max)) + " limit"
      : "Keep " + tags(next).map(t => t.text).join(", ");
    return [{ next, title, effect: group.map(g => g.effect).join(", "), results }];
  }).slice(0,2);
}
