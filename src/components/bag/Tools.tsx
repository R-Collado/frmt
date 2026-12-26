"use client";

import { Roll } from "../Roll";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "../../app/shop/listing";
import { Icon } from "../Icon";
import { added, type Line } from "../combos/bag";
import { Drawer } from "../search/Drawer";
import { SearchContent } from "../search/Search";
import { Bag } from "./Bag";
import s from "./bag.module.css";

import { usePathname, useRouter } from "next/navigation";
import { useBag } from "./useBag";

export function Tools({ items }: { items: Product[] }) {
  const router = useRouter();
  const path = usePathname();
  const entering = useRef(false);
  const [panel, setPanel] = useState<"search" | "bag" | null>(null);
  const [closing, setClosing] = useState(false);
  const [recent, setRecent] = useState<Line[]>([]);
  const finish = useCallback(() => {
    entering.current = false;
    setPanel(null);
    setClosing(false);
    setRecent([]);
  }, []);
  const dismiss = () => setClosing(true);
  const {rows, count, subtotal} = useBag(items);
  function checkout() {
    entering.current = path !== "/checkout";
    dismiss();
  }
  function closed() {
    if (entering.current) router.push("/checkout");
    finish();
  }

  useEffect(() => {
    function show(event: Event) {
      setRecent((event as CustomEvent<Line[]>).detail);
      setClosing(false);
      setPanel("bag");
    }
    function edit() { setPanel("bag"); }
    window.addEventListener("frmt-open-bag", edit);
    window.addEventListener(added, show);
    if (path === "/shop" && location.hash === "#bag") {
      history.replaceState(null, "", location.pathname + location.search);
      document.querySelector<HTMLButtonElement>('[data-tool="bag"]')?.click();
    }
    return () => {
      window.removeEventListener(added, show);
      window.removeEventListener("frmt-open-bag", edit);
    };
  }, [path]);

  return <>
    {(["search", "bag"] as const).map(tool => <button key={tool} type="button"
      aria-label={tool === "search" ? "Search" : count ? "Bag (" + count + ")" : "Bag"}
      aria-haspopup="dialog" aria-expanded={panel === tool} data-drawer-trigger="" data-tool={tool}
      onClick={event => {
        if (document.querySelector("dialog[open]")) return;
        event.currentTarget.focus({preventScroll:true});
        setPanel(tool);
      }}>
      <span className={s.trigger}><Icon name={tool} />{tool}
        {tool === "bag" && count > 0 && <b className={s.count}><Roll value={count} /></b>}
      </span>
    </button>)}
    {panel && <Drawer onClosed={closed} labelledBy={panel + "-title"} closing={closing} finish={finish} dismiss={dismiss}>
      {panel === "search" ? <SearchContent items={items} finish={finish} dismiss={dismiss} /> :
        <Bag checkout={checkout} subtotal={subtotal} items={items} rows={rows} count={count} recent={recent} finish={finish}
          dismiss={dismiss} search={() => setPanel("search")} />}
    </Drawer>}
  </>;
}
