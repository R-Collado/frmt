"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Product } from "../../app/shop/listing";
import { readLines, snapshot, subscribe } from "../combos/bag";

export function useBag(items: Product[]) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    const index = new Map(items.flatMap(product =>
      product.variants.map(variant => [variant.sku, {product, variant}] as const)));
    const rows = readLines(raw ?? "[]").flatMap(line => {
      const entry = index.get(line.sku);
      return entry && Number.isSafeInteger(line.quantity * entry.variant.priceCents)
        ? [{ ...line, ...entry }] : [];
    });
    const count = rows.reduce((sum, row) => sum + row.quantity, 0);
    const subtotal = rows.reduce((sum, row) => sum + row.variant.priceCents * row.quantity, 0);
    return {raw, rows, count, subtotal};
  }, [items, raw]);
}
