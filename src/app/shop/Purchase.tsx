import { Roll } from "../../components/Roll";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { addToBag } from "../../components/combos/bag";
import { swatches, type Product, type Variant } from "./listing";
import { productHref } from "./productHref";
import s from "./shop.module.css";

type Selection = { product: Product; variant: Variant; choose: (sku: string) => void };

export function Finishes({ product, variant, choose, preview }: Selection & { preview?: (value?: Variant) => void }) {
  if (product.sized) return <div className={s.dots} aria-label="Silver">
    <span className={s.silver} style={{ backgroundColor: swatches.Silver }} />
  </div>;
  return <div className={s.dots} role="group" aria-label={product.name + " finish"}
    onPointerLeave={() => preview?.()}>
    {product.variants.map(v =>
      <button type="button" key={v.sku} aria-label={v.finish} title={v.finish} aria-pressed={variant.finish === v.finish}
        onPointerEnter={e => { if (e.pointerType === "mouse") preview?.(v); }}
        onPointerLeave={() => preview?.()}
        onClick={() => choose(v.sku)}>
        <span style={{backgroundColor: swatches[v.finish]}} />
      </button>)}
  </div>;
}

export function Purchase({ product, variant, choose, hasSelection, children, onView }: Selection & {
  hasSelection: boolean; children: ReactNode; onView?: () => void;
}) {
  const [quantity,setQuantity] = useState(1);
  const [notice,setNotice] = useState("");

  const total = quantity * variant.priceCents;
  function select(sku: string) {
    setNotice("");
    choose(sku);
  }
  function purchase() {
    if (product.sized && !hasSelection) return;
    try {
      addToBag([{ sku: variant.sku, quantity }]);
      onView?.();
      setNotice(`Added ${quantity} × ${product.name} to bag`);
    } catch { setNotice("Could not save your bag. Please try again."); }
  }
  return <form className={s.info} onSubmit={e => {e.preventDefault(); purchase();}}>
      {children}
      <div className={s.line}>{product.sized ? "Finish" : product.option}<span>{variant.finish}</span></div>
      <Finishes product={product} variant={variant} choose={select} />
      {product.sized && <label className={s.line}>{product.option}
        <select required value={hasSelection ? variant.sku : ""} onChange={e => { select(e.target.value); }}>
          <option value="" disabled>Choose {product.option}</option>
          {product.variants.map(v => <option key={v.sku} value={v.sku}>{v.value}</option>)}
        </select>
      </label>}
      <div className={s.quantity}>Quantity
        <button type="button" aria-label="Decrease quantity" disabled={quantity===1} onClick={() => {setQuantity(n => Math.max(1,n-1));setNotice("");}}>−</button>
        <output><Roll value={quantity} /></output>
        <button type="button" aria-label="Increase quantity" onClick={() => {setQuantity(n => n+1);setNotice("");}}>+</button>
      </div>
      <button data-action className={s.primary}>Add to bag <Roll money value={total} /></button>
      <div role="status">{notice}</div>
      {onView && <Link data-arrow="diagonal" onNavigate={onView} className={s.link} prefetch={false}
        href={productHref(product.id, product.sized && !hasSelection ? undefined : variant.sku)}>
        View product <span aria-hidden>↗</span>
      </Link>}
    </form>;
}
