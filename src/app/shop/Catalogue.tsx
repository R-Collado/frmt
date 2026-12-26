"use client";

import { Roll } from "../../components/Roll";
import { openProduct, restoredColours } from "../../components/storefrontTravel";
import Link from "next/link";
import { productHref } from "./productHref";
import Image from "next/image";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { categories } from "../../catalogue/categories";
import { euros } from "../../catalogue/price";
import { alternatives, cents, empty, label, listing, orders, parse, serialize, tags, type Product, type Query } from "./listing";
import { Card, Preview, photos } from "./Product";
import { Surface } from "./Surface";
import { Filters } from "./Filters";
import s from "./shop.module.css";

export function Catalogue({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const query = parse(new URLSearchParams(params.toString()));
  return <Results products={products} query={query} />;
}

function Results({ products, query }: { products: Product[]; query: Query }) {
  const [panel, setPanel] = useState<"filters" | "sort" | Product | null>(null);
  const scope = query.q + ":" + query.finish.join(",") + ":";
  const [selected, setSelected] = useState(restoredColours);
  const heading = useRef<HTMLHeadingElement>(null);
  const filters = useRef<HTMLButtonElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<Element, DOMRect>());
  const results = listing(products, query);
  const defaults = new Map(results.map(({product, variant}) => [product.id, variant]));
  const active = tags(query);
  const chipKey = JSON.stringify([query.q, ...active.map(tag => tag.text)]);
  const groups = [query.category.length, query.finish.length, query.min || query.max].filter(Boolean).length;
  const lamp = products.find(p => p.id === "pleat-table-lamp")!;
  const category = query.category.length > 1 ? "multiple" : query.category[0] ?? "";
  const sort = orders.find(([key]) => key === query.sort)!;
  // Measure only the small chip strip, never the product grid.
  useLayoutEffect(() => {
    const before = positions.current;
    positions.current = new Map();
    if (!before.size || !chips.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const moved = Array.from(chips.current.children).map(el => {
      const old = before.get(el);
      const rect = el.getBoundingClientRect();
      return {el, x:old ? old.left - rect.left : 0, y:old ? old.top - rect.top : 0};
    });
    const animations = moved.filter(item => item.x || item.y).map(({el,x,y}) =>
      el.animate([{transform:`translate(${x}px,${y}px)`},{transform:"none"}],
        {duration:200,easing:"cubic-bezier(.22,.75,.22,1)"}));
    if (!animations.length) return;
    function stop() { animations.forEach(a => a.cancel()); }
    reduced.addEventListener("change",stop);
    return () => { reduced.removeEventListener("change",stop); stop(); };
  },[chipKey]);
  function close() { setPanel(null); }
  function commit(next: Query) {
    close();
    const href = serialize(next, new URL(location.href));
    if (href === location.href) return;
    if (chips.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of chips.current.children) positions.current.set(el,el.getBoundingClientRect());
    }
    window.history.pushState(null, "", href);
  }
  function shortcut(value: string) { commit({ ...query, category: value ? [value] : [] }); }
  function current(product: Product) {
    return product.variants.find(v => v.sku === selected[scope + product.id]) ??
      defaults.get(product.id) ?? product.variants[0];
  }
  function controls(product: Product) {
    return { product, hasSelection: !!selected[scope + product.id], variant: current(product), choose: (sku: string) => setSelected(prev => ({ ...prev, [scope + product.id]: sku })) };
  }
  const minimum = !results.length && category && category !== "multiple" ?
    Math.min(...products.filter(p => p.category === category).flatMap(p => p.variants.map(v => v.priceCents))) : null;
  return <main className={s.shop} id="home">
    <div className={s.title}>
      <h1 ref={heading} tabIndex={-1}>{query.q ? "Search results" : "All objects"}</h1>
      <span role="status"><Roll value={results.length} />{groups || query.q ? " of " + products.length : ""} items</span>
    </div>
    <div className={s.toolbar}>
      <div className={s.shortcuts} role="group" aria-label="Categories">
        {[{slug:"",label:"All"}, ...categories].map(c =>
          <button key={c.slug} aria-pressed={c.slug ? query.category.includes(c.slug) : !category}
            onClick={() => shortcut(c.slug)}><span data-frame>{c.label}</span></button>)}
      </div>
      <label className={s.mobile}>
        {category === "multiple" ? `Categories (${query.category.length})` : label(category) ?? "All categories"} <span aria-hidden>⌄</span>
        <select aria-label="Category" value={category} onChange={e => shortcut(e.target.value)}>
          {category === "multiple" && <option disabled value="multiple">{query.category.map(label).join(", ")}</option>}
          <option value="">All categories</option>
          {categories.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
      </label>
      <button ref={filters} aria-haspopup="dialog" onClick={() => setPanel("filters")}><span data-frame>
        <svg aria-hidden width="18" height="14" viewBox="0 0 20 14" stroke="currentColor" fill="var(--paper)">
          <path d="M0 4h20M0 10h20"/><circle cx="7" cy="4" r="2"/><circle cx="14" cy="10" r="2"/>
        </svg> Filters{groups > 0 && ` (${groups})`}</span></button>
      <button aria-haspopup="dialog" aria-label={"Sort by, " + sort[1]} onClick={e => { e.currentTarget.focus(); setPanel("sort"); }}>
        <span data-frame>Sort by <span aria-hidden>⌄</span></span></button>
    </div>
    <div className={s.strip} data-active={!!groups || !!query.q}><div ref={chips} className={s.tags}>
      {query.q && <button aria-label="Remove search" onClick={() => {
        filters.current?.focus({preventScroll:true}); commit({ ...query, q: "" });
      }}>“{query.q}”　×</button>}
      {active.map(tag => <button key={tag.text} aria-label={"Remove " + tag.text}
        onClick={() => { filters.current?.focus({preventScroll:true}); commit(tag.next); }}>{tag.text}　×</button>)}
      {!!groups && <button data-retrace className={s.link} onClick={() => { filters.current?.focus({preventScroll:true}); commit({ ...empty, q: query.q, sort: query.sort }); }}>Clear all</button>}
    </div></div>
    {results.length ? <div className={s.grid}>
      {results.map(({ product }, index) => <Fragment key={product.id}>
        {index === 8 && !query.q && !groups && query.sort === "featured" &&
          <Link data-arrow="diagonal" className={s.feature} href={productHref(lamp.id)} prefetch={false}>
            <span data-frame="photo"><Image fill sizes="(max-width:760px) 89vw, 45vw" src="/images/editorial/categories/living.webp" alt="" /></span>
            <small>Living</small>{lamp.name}<span aria-hidden>↗</span>
          </Link>}
        <Card {...controls(product)} navigate={() => openProduct(product.id, selected, scope)} eager={index < 4} open={() => setPanel(product)} />
      </Fragment>)}
    </div> : <section className={s.empty}>
      <h2>No matching objects</h2>
      <p>{minimum && minimum > cents(query.max)
        ? `${label(category)} starts at ${euros(minimum)}. Your limit is ${euros(cents(query.max))}.`
        : "No objects match your current selection."}</p>
      {alternatives(products, query).map(choice => {
        const first = choice.results[0];
        return <button key={choice.title} data-arrow="right" className={s.recover} onClick={() => {
          heading.current?.focus({preventScroll:true}); commit(choice.next);
        }}>
          <span data-frame="photo"><Image width={72} height={72} src={photos(first.product, first.variant)[0]} alt="" /></span>
          <span>{choice.title}<small>{choice.results.length} {choice.results.length === 1 ? "object" : "objects"} {choice.effect}</small></span>
          <span aria-hidden>→</span>
        </button>;
      })}
      <button data-retrace className={s.link} onClick={() => setPanel("filters")}>Edit filters</button>
    </section>}
    {panel === "filters" && <Filters {...{products,query,commit,close}} />}
    {panel === "sort" && <Surface kind="sort" title="Sort by" close={close}>
      {orders.map(([key,text]) => <button className={s.order} key={key} aria-pressed={key === query.sort}
        onClick={() => commit({ ...query, sort:key })}>{text}</button>)}
    </Surface>}
    {panel && typeof panel === "object" && <Preview {...controls(panel)} close={close} />}
  </main>;
}
