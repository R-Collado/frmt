"use client";

import { Photography, useSwipe } from "../../../components/Photography";
import { useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";
import { gallery } from "../../../catalogue/gallery";
import { euros } from "../../../catalogue/price";
import { type Product, slug } from "../listing";
import { Purchase } from "../Purchase";
import { Viewer } from "./Viewer";
import s from "./details.module.css";

function Gallery({ id, subject, finish }: { id: string; subject: string; finish: string }) {
  const [zoom,setZoom] = useState<HTMLButtonElement | null>(null);
  const close = useCallback(()=>setZoom(null),[]);
  const [order,setOrder] = useState([0,1,2]);
  const [lastSwap,setLastSwap] = useState("");
  function select(index:number) {
    setLastSwap(finish);
    setOrder(previous => previous.map(role => role === index ? previous[0] : role === previous[0] ? index : role));
  }
  const {slide,clear,handlers,tap} = useSwipe(order[0],select);
  const paths = gallery(id, slug(finish));
  const images = [
    { src: paths.main, alt: subject, sizes: "(max-width: 930px) 58vw, 39.2vw" },
    { src: paths.detail, alt: "Detail of " + subject, sizes: "(max-width: 930px) 30vw, 19vw" },
    { src: paths.lifestyle, alt: subject + " in use", sizes: "(max-width: 930px) 30vw, 19vw" },
  ];
  return <div data-gallery className={s.mosaic}>
    {order.map((role,i) => {
      const main = i === 0;
      const image = images[main && slide ? slide.index : role];
      return <button key={i} type="button" aria-haspopup={main ? "dialog" : undefined}
        {...(main ? handlers : {})}
        aria-label={(main ? "Enlarge " : "Show ") + image.alt} onClick={event => {
          if (!main) { tap(role); return; }
          event.currentTarget.focus({preventScroll:true});
          setZoom(event.currentTarget);
        }}>
        <span data-frame="photo"><Photography src={image.src} alt={image.alt} sizes={images[i].sizes}
          fallback={paths.main} eager priority={main} duration={slide || lastSwap === finish ? 350 : 300}
          slide={main ? slide : undefined} clear={main ? clear : undefined} /></span>
        {main && <span className={s.plus} aria-hidden>+</span>}
      </button>;
    })}
    {zoom && <Viewer source={zoom} src={images[order[0]].src} alt={images[order[0]].alt}
      index={order[0]} step={delta=>select((order[0]+delta+3)%3)} close={close} />}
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
