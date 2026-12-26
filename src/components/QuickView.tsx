"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Product } from "../app/shop/listing";
import shop from "../app/shop/shop.module.css";
import styles from "./ProductGrid.module.css";

const Preview = dynamic(() => import("../app/shop/Product").then(module => module.Preview));

export function QuickView({ product, children }: { product: Product; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [sku, choose] = useState("");
  const variant = product.variants.find(v => v.sku === sku) ?? product.variants[0];
  return <>
    <button className={styles.card} type="button" aria-haspopup="dialog"
      onClick={event => { event.currentTarget.focus({preventScroll:true}); setOpen(true); }}>
      {children}
    </button>
    {open && <div className={shop.shop} style={{display:"contents"}}>
      <Preview product={product} variant={variant} hasSelection={!!sku} choose={choose} close={() => setOpen(false)} />
    </div>}
  </>;
}
