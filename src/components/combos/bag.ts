export type Line = { sku: string; quantity: number };
const key = "frmt.bag.v2";
const changed = "frmt-bag-change";
export const added = "frmt-bag-added";

export function snapshot() {
  try { return localStorage.getItem(key) ?? "[]"; }
  catch { return "[]"; }
}

export function subscribe(refresh: () => void) {
  window.addEventListener(changed, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(changed, refresh);
    window.removeEventListener("storage", refresh);
  };
}

// Read legacy grouped purchases and new flat lines. Never import stored prices.
export function readLines(raw: string): Line[] {
  let records: unknown;
  try { records = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(records)) return [];
  const quantities = new Map<string, number>();
  for (const record of records) {
    for (const line of Array.isArray(record?.items) ? record.items : [record]) {
      if (typeof line?.sku !== "string" || !line.sku || !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
      const quantity = (quantities.get(line.sku) ?? 0) + line.quantity;
      if (Number.isSafeInteger(quantity)) quantities.set(line.sku, quantity);
    }
  }
  return Array.from(quantities, ([sku, quantity]) => ({ sku, quantity }));
}

export function save(lines: Line[]) {
  localStorage.setItem(key, JSON.stringify(lines.map(({sku, quantity}) => ({sku, quantity}))));
  window.dispatchEvent(new Event(changed));
}

export function addToBag(items: Line[]) {
  const lines = readLines(snapshot());
  for (const {sku, quantity} of items) {
    const row = lines.find(line => line.sku === sku);
    const total = (row?.quantity ?? 0) + quantity;
    if (!sku || !Number.isSafeInteger(total) || quantity < 1) throw new Error("Invalid bag addition");
    if (row) row.quantity = total;
    else lines.push({sku, quantity});
  }
  save(lines);
  window.dispatchEvent(new CustomEvent(added, { detail: items }));
}
