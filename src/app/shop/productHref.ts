export function productHref(id: string, sku?: string) {
  return `/shop/${id}` + (sku ? "?variant=" + encodeURIComponent(sku) : "");
}
