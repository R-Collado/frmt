"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { gallery } from "../../../catalogue/gallery";
import { euros } from "../../../catalogue/price";
import { type Product, slug } from "../listing";
import { Purchase } from "../Purchase";
import { Surface } from "../Surface";
import s from "./details.module.css";

function Gallery({ id, subject, finish }: { id: string; subject: string; finish: string }) {
  const [zoom, setZoom] = useState<number | null>(null);
  const paths = gallery(id, slug(finish));
  const images = [
    { src: paths.main, alt: subject, sizes: "(max-width: 930px) 58vw, 39.2vw" },
    { src: paths.detail, alt: "Detail of " + subject, sizes: "(max-width: 930px) 30vw, 19vw" },
    { src: paths.lifestyle, alt: subject + " in use", sizes: "(max-width: 930px) 30vw, 19vw" },
  ];
  function step(delta: number) {
    setZoom(i => i === null ? null : (i + delta + images.length) % images.length);
  }
  return <div data-gallery className={s.mosaic}>
    {images.map(({ src, alt, sizes }, i) => <button key={src} type="button" aria-haspopup="dialog"
      aria-label={"Enlarge " + alt} onClick={event => { event.currentTarget.focus({preventScroll:true}); setZoom(i); }}>
      <span data-frame="photo"><Image src={src} alt={alt} sizes={sizes} fill loading="eager"
        fetchPriority={i === 0 ? "high" : "auto"} /></span>
      {i === 0 && <span className={s.plus} aria-hidden>+</span>}
    </button>)}
    {zoom !== null && <Surface kind="zoom" title={subject} close={() => setZoom(null)}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={s.large}><Image key={images[zoom].src} src={images[zoom].src}
        alt={images[zoom].alt} fill sizes="(max-width: 930px) 100vw, 85vw" /></div>
      <div className={s.steps}>
        <button aria-label="Previous image" onClick={() => step(-1)}>←</button>
        <span role="status">{zoom + 1} / {images.length}</span>
        <button aria-label="Next image" onClick={() => step(1)}>→</button>
      </div>
    </Surface>}
  </div>;
}

export function Details({ product, description }: { product: Product; description: string }) {
  const values = useSearchParams().getAll("variant");
  const selected = product.variants.find(v => values.length === 1 && v.sku === values[0]);
  const variant = selected ?? product.variants[0];
  function choose(sku: string) {
    const url = new URL(location.href);
    url.searchParams.set("variant", sku);
    window.history.replaceState({frmtOrigin: history.state?.frmtOrigin}, "", url);
  }
  return <>
    <div data-enter className={s.title}>
      <h1>{product.name}</h1>
      <span aria-live="polite">{euros(variant.priceCents)}</span>
    </div>
    <div className={s.layout}>
      <Gallery id={product.id} subject={product.name + " in " + variant.finish} finish={variant.finish} />
      <div data-purchase data-sku={selected?.sku} className={s.panel}>
        <Purchase product={product} variant={variant} choose={choose} hasSelection={!!selected}>
          <p>{description}</p>
        </Purchase>
        <details>
          <summary>Product details</summary>
          <dl>
            <div><dt>{product.option}</dt><dd>{product.variants.map(v => v.value).join(", ")}</dd></div>
            {(!product.sized || selected) && <div><dt>SKU</dt><dd>{variant.sku}</dd></div>}
          </dl>
        </details>
      </div>
    </div>
  </>;
}
