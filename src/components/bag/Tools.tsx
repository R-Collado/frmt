"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Product } from "../../app/shop/listing";
import { Icon } from "../Icon";
import { added, readLines, snapshot, subscribe, type Line } from "../combos/bag";
import { Drawer } from "../search/Drawer";
import { SearchContent } from "../search/Search";
import { Bag } from "./Bag";
import s from "./bag.module.css";

const serverSnapshot = () => "[]";

export function Tools({ items }: { items: Product[] }) {
  const [panel, setPanel] = useState<"search" | "bag" | null>(null);
  const [closing, setClosing] = useState(false);
  const [recent, setRecent] = useState<Line[]>([]);
  const finish = useCallback(() => {
    setPanel(null);
    setClosing(false);
    setRecent([]);
  }, []);
  const dismiss = () => setClosing(true);
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const index = useMemo(() => new Map(items.flatMap(product =>
    product.variants.map(variant => [variant.sku, {product, variant}] as const))), [items]);
  const rows = readLines(raw).flatMap(line => {
    const entry = index.get(line.sku);
    return entry && Number.isSafeInteger(line.quantity * entry.variant.priceCents)
      ? [{ ...line, ...entry }] : [];
  });
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);

  useEffect(() => {
    function show(event: Event) {
      setRecent((event as CustomEvent<Line[]>).detail);
      setClosing(false);
      setPanel("bag");
    }
    window.addEventListener(added, show);
    return () => window.removeEventListener(added, show);
  }, []);

  return <>
    {(["search", "bag"] as const).map(tool => <button key={tool} type="button"
      aria-label={tool === "search" ? "Search" : count ? "Bag (" + count + ")" : "Bag"}
      aria-haspopup="dialog" aria-expanded={panel === tool} data-drawer-trigger=""
      onClick={event => {
        if (document.querySelector("dialog[open]")) return;
        event.currentTarget.focus({preventScroll:true});
        setPanel(tool);
      }}>
      <span className={s.trigger}><Icon name={tool} />{tool}
        {tool === "bag" && count > 0 && <b key={count} className={s.count}>{count}</b>}
      </span>
    </button>)}
    {panel && <Drawer labelledBy={panel + "-title"} closing={closing} finish={finish} dismiss={dismiss}>
      {panel === "search" ? <SearchContent items={items} finish={finish} dismiss={dismiss} /> :
        <Bag items={items} rows={rows} count={count} recent={recent} finish={finish}
          dismiss={dismiss} search={() => setPanel("search")} />}
    </Drawer>}
  </>;
}
