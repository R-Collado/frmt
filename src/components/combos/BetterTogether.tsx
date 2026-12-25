"use client";

import { useEffect, useRef, useState } from "react";
import type { Combo, Product } from "./catalogue";
import { addToBag } from "./bag";
import { Scene } from "./Scene";
import { Photo } from "./Photo";
import styles from "./combos.module.css";

const currency = new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", minimumFractionDigits: 0,
});
const euros = (cents: number) => currency.format(cents / 100);

function Tabs({ combos, active, select }: {
  combos: Combo[]; active: number; select: (index: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = list.current!;
    const tab = bar.querySelector<HTMLElement>('[aria-selected="true"]')!;
    function align() {
      const left = tab.offsetLeft;
      const width = tab.offsetWidth;
      bar.style.setProperty("--left", left + "px");
      bar.style.setProperty("--width", width + "px");
    }
    const observer = new ResizeObserver(align);
    observer.observe(bar);
    observer.observe(tab);
    align();
    return () => observer.disconnect();
  }, [active]);

  return (
    <div ref={list} className={styles.tabs} role="tablist" aria-label="Combinations">
      {combos.map(({ slug, name }, index) => (
        <button key={slug} id={slug} role="tab" aria-selected={active === index}
          aria-controls="combo-panel" tabIndex={active === index ? 0 : -1}
          onClick={() => select(index)}
          onKeyDown={event => {
            const count = combos.length;
            const next = new Map([
              ["ArrowRight", (index + 1) % count], ["ArrowLeft", (index + count - 1) % count],
              ["Home", 0], ["End", count - 1],
            ]).get(event.key);
            if (next === undefined) return;
            event.preventDefault();
            select(next);
            document.getElementById(combos[next].slug)?.focus({ preventScroll: true });
          }}>{name}</button>
      ))}
    </div>
  );
}

function Colours({ product, current, choose }: {
  product: Product; current: number; choose: (index: number) => void;
}) {
  if (product.variants.length === 1) return <span>{product.material}</span>;
  return (
    <div className={styles.colours} role="group" aria-label={product.name + " colour"}>
      {product.variants.map(({ sku, color, swatch }, index) => (
        <label key={sku}>
          <input type="radio" name={product.slug} aria-label={color}
            style={{ backgroundColor: swatch }} checked={index === current}
            onChange={() => choose(index)} />
        </label>
      ))}
      <span>{product.variants[current].color}</span>
    </div>
  );
}

type Connection = { slug: string; source: "row" | "spot" };

export function BetterTogether({ combos }: { combos: Combo[] }) {
  const section = useRef<HTMLElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [annotation, setAnnotation] = useState<string | null>(null);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [variants, setVariants] = useState<Record<string, number>>({});
  const [excluded, setExcluded] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");
  const combo = combos[active];
  const variant = (item: Product) => item.variants[variants[item.slug] ?? 0];
  const enlarged = preview === null ? null : combo.products[preview];
  const selected = combo.products.filter(item => !excluded[item.slug]);
  const complete = selected.length === combo.products.length;
  const original = combo.products.reduce((sum, item) => sum + item.priceCents, 0);
  const subtotal = selected.reduce((sum, item) => sum + item.priceCents, 0);
  const total = complete ? combo.priceCents : subtotal;
  const label = complete ? "Add both to bag" : selected.length ? "Add to bag" : "Select a product";

  useEffect(() => {
    const root = section.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      root.dataset.enter = "true";
      observer.disconnect();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (preview === null) {
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
      return;
    }
    close.current?.focus({ preventScroll: true });
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [preview]);

  // Dismiss on an outside tap without consuming the event or blocking scrolling.
  useEffect(() => {
    if (!annotation) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    function outside(event: Event) {
      if (!(event.target instanceof Element && event.target.closest("[data-hotspot]"))) {
        setAnnotation(null);
      }
    }
    document.addEventListener("pointerdown", outside, options);
    document.addEventListener("focusin", outside, options);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") setAnnotation(null);
    }, options);
    return () => controller.abort();
  }, [annotation]);

  function connect(slug: string, source: Connection["source"]) {
    function clear() {
      setConnection(current => current?.slug === slug && current.source === source ? null : current);
    }

    return {
      "data-linked": annotation
        ? source === "row" && annotation === slug
        : connection?.slug === slug && connection.source !== source,
      onPointerEnter(event: React.PointerEvent) {
        if (event.pointerType === "mouse") setConnection({ slug, source });
      },
      onPointerLeave: clear,
      onPointerCancel: clear,
      onFocus(event: React.FocusEvent) {
        if (event.target.matches(":focus-visible")) setConnection({ slug, source });
      },
      onBlur: clear,
    };
  }

  function dismiss() {
    setPreview(null);
  }

  function purchase() {
    if (!selected.length) return;
    try {
      addToBag({
        bundle: complete ? combo.slug : null, priceCents: total,
        items: selected.map(item => ({ slug: item.slug, sku: variant(item).sku, quantity: 1 })),
      });
      setNotice("Added to bag");
    } catch {
      setNotice("Could not save your bag");
    }
  }

  return (
    <section ref={section} className={styles.section} aria-labelledby="combos-title">
      <div className={styles.header}>
        <h2 className="shopping-heading" id="combos-title">Better together.</h2>
        <Tabs combos={combos} active={active} select={index => {
          if (index === active) return;
          opener.current = null;
          setPreview(null);
          setNotice("");
          section.current?.setAttribute("data-switched", "");
          setConnection(null);
          setAnnotation(null);
          setActive(index);
        }} />
      </div>
      <div role="tabpanel" id="combo-panel" aria-labelledby={combo.slug} className={styles.panel}>
        <div className={styles.scene} data-preview={!!enlarged}>
          <Scene combo={combo} annotation={annotation}
            annotate={slug => {
              setConnection(null);
              setAnnotation(current => current === slug ? null : slug);
            }}
            connect={slug => connect(slug, "spot")}
            preview={enlarged ? { src: variant(enlarged).image, name: enlarged.name } : null}
            open={(index, trigger) => {
              setAnnotation(null);
              setConnection(null);
              opener.current = trigger;
              setPreview(index);
            }} />
          {enlarged && <>
            <button className={styles.close} ref={close} onClick={dismiss} aria-label="Close preview">×</button>
            <span className={styles.caption}>{enlarged.name}　/　{enlarged.variants.length === 1
              ? enlarged.material : variant(enlarged).color}</span>
          </>}
        </div>
        <div className={styles.details}>
          <div>
            <div key={combo.slug} className={styles.intro}>
              <h3>{combo.name}</h3>
              <p>{combo.description}</p>
            </div>
            {combo.products.map((item, index) => (
              <div className={styles.row} key={item.slug} {...connect(item.slug, "row")}>
                <label className={styles.check}>
                  <input type="checkbox" checked={!excluded[item.slug]} aria-label={"Include " + item.name}
                    onChange={event => {
                      setNotice("");
                      setExcluded({ ...excluded, [item.slug]: !event.target.checked });
                    }} />
                </label>
                <button className={styles.thumb} aria-label={"Preview " + item.name}
                  aria-pressed={preview === index}
                  onClick={event => {
                    if (preview === index) return dismiss();
                    setConnection(null);
                    opener.current = event.currentTarget;
                    setPreview(index);
                  }}>
                  <span data-frame id={"thumb-" + item.slug}>
                    <Photo src={variant(item).image} />
                  </span>
                </button>
                <div className={styles.product}>
                  <div><span>{item.name}</span><span>{euros(item.priceCents)}</span></div>
                  <Colours product={item} current={variants[item.slug] ?? 0} choose={value => {
                    setNotice("");
                    setVariants({ ...variants, [item.slug]: value });
                  }} />
                </div>
              </div>
            ))}
          </div>
          <div className={styles.purchase}>
            <div className={styles.price} aria-live="polite" aria-atomic="true" data-bundle={complete}>
              <s aria-hidden={!complete}>{euros(original)}</s>
              <strong>{euros(total)}</strong>
              <span aria-hidden={!complete}>Save {euros(original - combo.priceCents)}</span>
            </div>
            <button className={styles.buy} disabled={!selected.length} onClick={purchase}>
              <span aria-live="polite"><span key={notice}>{notice || label}</span></span> {!notice && !!selected.length && "↗"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
