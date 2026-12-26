"use client";

import { Roll } from "../Roll";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { categories, categoryHref } from "../../catalogue/categories";
import { gallery } from "../../catalogue/gallery";
import { euros } from "../../catalogue/price";
import { search, suggestions, type SearchItem } from "../../catalogue/search";
import { productHref } from "../../app/shop/productHref";
import { Icon } from "../Icon";

import s from "./search.module.css";

export function SearchContent({ items, dismiss, finish }: { dismiss: () => void; items: SearchItem[]; finish: () => void }) {
  const router = useRouter();
  const field = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => { field.current?.focus({ preventScroll: true }); }, []);
  const list = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const query = text.trim();
  const matches = query ? search(items, query) : [];
  const count = matches.length;
  const fallback = count ? null : suggestions(items, query);
  const products = fallback?.products ?? matches.slice(0,5);
  const firstCategory = matches[0]?.product.category;
  const categorySlug = fallback ? fallback.category :
    matches.every(hit => hit.product.category === firstCategory) ? firstCategory : undefined;
  const category = categories.find(c => c.slug === categorySlug);
  const state = !query ? "default" : count ? "results" : "empty";
  const resultsUrl = "/shop?" + new URLSearchParams({ q: query });
  const resultText = count + (count === 1 ? " result" : " results");

  function update(value: string) {
    setText(value);
    list.current?.scrollTo(0,0);
    field.current?.focus({ preventScroll: true });
  }
  return <div className={s.content} onKeyDown={event => {
    if (event.nativeEvent.isComposing) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(list.current!.querySelectorAll<HTMLElement>("button,a"));
    const index = links.indexOf(event.target as HTMLElement);
    if (index < 0 && event.target !== field.current) return;
    event.preventDefault();
    const next = index < 0 && event.key === "ArrowUp" ? links.length - 1 : index + (event.key === "ArrowDown" ? 1 : -1);
    (links[next] ?? field.current)?.focus();
  }}>
    <div className={s.header}>
      <h2 id="search-title">Search</h2>
      <button aria-label="Close search" onClick={dismiss}>×</button>
    </div>
    <form role="search" className={s.field} onSubmit={event => {
      event.preventDefault();
      if (query) { finish(); router.push(resultsUrl); }
    }}>
      <Icon name="search" />
      <input ref={field} aria-label="Search objects" placeholder="Search objects" autoComplete="off"
        enterKeyHint="search" value={text} onChange={event => update(event.target.value)} />
      {text && <button type="button" data-retrace className={s.clear} onClick={() => update("")}>Clear</button>}
    </form>
    <span className={s.status} role="status" aria-atomic="true">{query && resultText}</span>
    <div className={s.scroll} ref={list} data-drawer-scroll="">
      <div key={state} className={s.state}>
        {state === "empty" && <div className={s.empty}>
          <h3>No results for “{query}”</h3>
          <p>Try a shorter search, a different colour or a category.</p>
        </div>}
        {fallback && <section>
          <h3>{query ? "Try instead" : "Suggested searches"}</h3>
          <div className={s.terms}>{fallback.terms.map(term =>
            <button key={term} onClick={() => update(term)}>{term}</button>)}</div>
        </section>}
        <section>
          <h3>{count ? <><Roll value={count} />{count === 1 ? " result" : " results"}</> : "Recommended objects"}</h3>
          {products.map(({product, variant}) => {
            const src = gallery(product.id, variant.finish.toLowerCase().replaceAll(" ", "-")).main;
            return <Link key={product.id} className={s.product} prefetch={false} onNavigate={finish}
              href={productHref(product.id, product.sized ? undefined : variant.sku)}>
              <Image data-frame="photo" width={88} height={88} sizes="(max-width:760px) 18vw, 82px" src={src} alt="" />
              <span>{product.name}{!!count && <small>{variant.finish}</small>}</span>
              <span>{euros(variant.priceCents)}</span>
            </Link>;
          })}
        </section>
        {query && category && <section>
          <h3>Category</h3>
          <Link data-arrow="diagonal" className={s.action} prefetch={false} onNavigate={finish} href={categoryHref(category.slug)}>
            <span data-underline>{category.label}</span><span aria-hidden>↗</span>
          </Link>
        </section>}
      </div>
    </div>
    <Link prefetch={false} onNavigate={finish} data-arrow="diagonal" className={s.action} href={count ? resultsUrl : "/shop"}>
      <span data-underline>{count ? "View all " + resultText : "Shop all objects"}</span><span aria-hidden>↗</span>
    </Link>
  </div>;
}
