// Keep prototype SKUs out of the live catalogue bag without deleting saved data.
const key = "frmt.bag.v2";

type Addition = {
  bundle: string | null;
  priceCents: number;
  items: { slug: string; sku: string; quantity: number }[];
};

// Store a complete group in one write so a bundle cannot be partially added.
export function addToBag(addition: Addition) {
  const groups: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(groups)) throw new Error("Unrecognised bag format");
  localStorage.setItem(key, JSON.stringify([...groups, addition]));
}
