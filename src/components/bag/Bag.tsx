import { Roll } from "../Roll";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { slug, type Product, type Variant } from "../../app/shop/listing";
import { productHref } from "../../app/shop/productHref";
import { gallery } from "../../catalogue/gallery";
import { euros } from "../../catalogue/price";
import { readLines, save, snapshot, type Line } from "../combos/bag";
import { Icon } from "../Icon";
import s from "./bag.module.css";

import { label, type Row } from "./row";
type Removal = { row: Row; index: number; expires: number };
type Props = {
  checkout: () => void; subtotal: number; items: Product[]; rows: Row[]; count: number; recent: Line[];
  finish: () => void; dismiss: () => void; search: () => void;
};

const photo = (product: Product, variant: Variant) => gallery(product.id, slug(variant.finish)).main;
const arrow = <span aria-hidden="true">→</span>;
function Empty({items, finish, search}: Pick<Props, "items" | "finish" | "search">) {
  return <div className={s.empty}>
    <div>
      <Icon name="bag" />
      <h3>Your bag is empty</h3>
      <Link href="/shop" prefetch={false} onNavigate={finish} data-action data-arrow="right" className={s.primary}>Shop all objects {arrow}</Link>
    </div>
    <section>
      <h4>Explore objects</h4>
      <div className={s.explore}>
        {["stoneware-mug","desk-clock","canvas-tote"].map(id => {
          const product = items.find(item => item.id === id);
          if (!product) return null;
          const variant = product.variants[0];
          return <Link key={id} href={productHref(id)} prefetch={false} onNavigate={finish}>
            <Image data-frame="photo" width={144} height={144} alt="" src={photo(product, variant)}
              sizes="(max-width:760px) 28vw, (max-width:1660px) 13vw, 204px" />
            {product.name}<small>{euros(variant.priceCents)}</small>
          </Link>;
        })}
      </div>
    </section>
    <button data-arrow="right" className={s.secondary} onClick={search}><span data-underline>Search the catalogue</span> {arrow}</button>
  </div>;
}

function Item({row, finish, change, remove}: {
  row: Row; finish: () => void; change: (delta: number) => void; remove: (time: number) => void;
}) {
  const {product, variant, sku, quantity} = row;
  const name = product.name + ", " + label(row);
  return <div className={s.item}>
    <Link href={productHref(product.id, sku)} onNavigate={finish} prefetch={false} aria-label={name}>
      <Image data-frame="photo" width={115} height={115} alt="" src={photo(product, variant)}
        sizes="(max-width:760px) 25vw, (max-width:1660px) 10vw, 160px" />
      <span>{product.name}</span>
    </Link>
    <Roll money value={quantity * variant.priceCents} />
    <small>{label(row)}{quantity > 1 && "　/　" + euros(variant.priceCents) + " each"}</small>
    <div className={s.controls}>
      <div className={s.step}>
        <button aria-label={"Decrease quantity of " + name} disabled={quantity === 1} onClick={() => change(-1)}>−</button>
        <Roll value={quantity} />
        <button aria-label={"Increase quantity of " + name} onClick={() => change(1)}>+</button>
      </div>
      <button data-retrace className={s.remove} aria-label={"Remove " + name} onClick={() => remove(Date.now())}>Remove</button>
    </div>
  </div>;
}

export function Bag({checkout, subtotal, items, rows, recent, count, finish, dismiss, search}: Props) {
  const [removed, setRemoved] = useState<Removal[]>([]);
  const [message, announce] = useState("");
  const [error, setError] = useState("");

  const close = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const focusIndex = useRef<number | null>(null);
  useLayoutEffect(() => {
    const index = focusIndex.current;
    if (index === null) return;
    focusIndex.current = null;
    const links = list.current?.querySelectorAll<HTMLAnchorElement>("[data-row]:not([inert]) a");
    (links?.[index] ?? links?.[index-1] ?? close.current)?.focus();
  });
  const pending = removed.filter(r => !rows.some(line => line.sku === r.row.sku));
  const last = pending.at(-1);
  // Replay removals backwards to keep collapsing rows in their original slots.
  const display = [...rows];
  for (const {row, index} of pending.slice().reverse()) display.splice(index, 0, row);

  useEffect(() => {
    if (!recent.length) return;
    const target = list.current?.querySelector<HTMLElement>("[data-added]");
    target?.scrollIntoView({block:"nearest"});
    const names = Array.from(list.current?.querySelectorAll("[data-added] a") ?? [], a => a.getAttribute("aria-label"));
    if (names.length) {
      const timer = setTimeout(() => announce("Added to bag: " + names.join(", ")), 0);
      return () => clearTimeout(timer);
    }
  }, [recent]);

  const oldest = removed[0];
  useEffect(() => {
    if (!oldest) return;
    const timer = setTimeout(() => {
      if (document.activeElement === undo.current) close.current?.focus();
      const now = Math.max(oldest.expires, Date.now());
      setRemoved(prev => prev.filter(r => r.expires > now));
    }, Math.max(0, oldest.expires - Date.now()));
    return () => clearTimeout(timer);
  }, [oldest]);

  function update(next: Line[], notice: string) {
    try {
      save(next);
      announce(notice);
      setError("");

      return true;
    } catch {
      setError("Could not save your bag. Please try again.");
      return false;
    }
  }
  function change(row: Row, delta: number) {
    // A burst of clicks can precede the next external-store render.
    const lines = readLines(snapshot());
    const current = lines.find(line => line.sku === row.sku);
    if (!current) return;
    const quantity = current.quantity + delta;
    if (quantity < 1 || !Number.isSafeInteger(quantity * row.variant.priceCents)) return;
    current.quantity = quantity;
    const saved = update(lines, row.product.name + ", quantity " + quantity);
    if (saved && quantity === 1) focusIndex.current = rows.indexOf(row);
  }
  function remove(row: Row, time: number) {
    const index = rows.indexOf(row);
    if (!update(rows.filter(r => r !== row), row.product.name + " removed. Undo available.")) return;
    setRemoved([...pending, {row, index, expires: time + 5000}]);
    focusIndex.current = index;
  }
  function restore({row, index}: Removal) {
    const next = [...rows];
    next.splice(index, 0, row);
    if (!update(next, row.product.name + " restored")) return;
    setRemoved(pending.slice(0,-1));
    focusIndex.current = index;
  }

  return <div className={s.bag}>
    <header>
      <h2 id="bag-title">Your bag{!!count && <> (<Roll value={count} />)</>}</h2>
      <button ref={close} aria-label="Close bag" onClick={dismiss}>×</button>
    </header>
    <span role="status" className={s.status}>{message}</span>
    {error && <div role="alert">{error}</div>}
    <div className={s.scroll} ref={list} data-drawer-scroll="">
      {display.map(row => <div key={row.sku} className={s.slot} data-row="" inert={!rows.includes(row)}
        data-added={recent.some(r => r.sku === row.sku) || undefined}>
        <div><Item row={row} finish={finish} change={delta => change(row,delta)} remove={time => remove(row, time)} /></div>
      </div>)}
      {count ? <button data-arrow="right" className={s.secondary} onClick={dismiss}><span data-underline>Continue shopping</span> {arrow}</button>
        : <Empty items={items} finish={finish} search={search} />}
    </div>
    {last && <div className={s.undo}>{last.row.product.name} removed
      <button ref={undo} onClick={() => restore(last)}>Undo</button>
    </div>}
    {!!count && <footer>
      <div>Subtotal <Roll money value={subtotal} /></div>
      <small role="status">Shipping calculated at checkout.</small>
      <button data-action data-arrow="right" className={s.primary} onClick={checkout}>Checkout {arrow}</button>
    </footer>}
  </div>;
}
