import type { Row } from "../../components/bag/useBag";
import type { Product } from "../shop/listing";

export const methods = {
  standard: { name: "Standard", days: "3–5 days", cents: 500 },
  express: { name: "Express", days: "1–2 days", cents: 1200 },
} as const;
export type Method = keyof typeof methods;
export const total = (subtotal: number, method: Method) => subtotal + methods[method].cents;

export type Address = { name: string; street: string; postcode: string; city: string; country: string };
type Receipt = {
  reference: string; method: Method; delivery: number; total: number;
  lines: {sku: string; quantity: number; price: number}[];
};
let latest: { receipt: Receipt; address: Address } | undefined;
const key = "frmt.demo.receipt";

export function complete(rows: Row[], method: Method, amount: number, address: Address) {
  const receipt: Receipt = {
    reference: "FR–" + Math.floor(1000 + Math.random() * 9000),
    method, delivery: methods[method].cents, total: amount,
    lines: rows.map(({sku, quantity, variant}) => ({sku, quantity, price: variant.priceCents})),
  };
  const previous = latest;
  latest = {receipt, address};
  let stored: string | null = null;
  try {
    stored = sessionStorage.getItem(key);
    sessionStorage.setItem(key, JSON.stringify(receipt));
  } catch { /* The in-memory receipt still supports client navigation. */ }
  return () => {
    latest = previous;
    try {
      if (stored === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, stored);
    } catch { /* Storage is unavailable. */ }
  };
}

export function getReceipt(items: Product[]) {
  try {
    const receipt: Receipt = latest?.receipt ?? JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!receipt || typeof receipt.reference !== "string" || !/^FR–\d{4}$/.test(receipt.reference) ||
        !(receipt.method === "standard" || receipt.method === "express") ||
        !Array.isArray(receipt.lines) || !receipt.lines.length ||
        !Number.isSafeInteger(receipt.delivery) || receipt.delivery < 0 ||
        !Number.isSafeInteger(receipt.total)) return null;
    const seen = new Set<string>();
    const rows: Row[] = [];
    let sum = receipt.delivery;
    for (const {sku, quantity, price} of receipt.lines) {
      const product = items.find(p => p.variants.some(v => v.sku === sku));
      const variant = product?.variants.find(v => v.sku === sku);
      if (!product || !variant || seen.has(sku) || !Number.isSafeInteger(quantity) || quantity < 1 ||
          !Number.isSafeInteger(price) || price < 1) return null;
      seen.add(sku);
      rows.push({product, sku, quantity, variant: {...variant, priceCents: price}});
      sum += quantity * price;
    }
    return sum === receipt.total ? {receipt, rows, address: latest?.address} : null;
  } catch { return null; }
}
