import Link from "next/link";
import { productHref } from "./productHref";
import Image from "next/image";
import { useRef, useState } from "react";
import { gallery } from "../../catalogue/gallery";
import { euros } from "../../catalogue/price";
import { Purchase, Finishes } from "./Purchase";
import { slug, type Product, type Variant } from "./listing";
import { Surface } from "./Surface";
import s from "./shop.module.css";

type Selection = { product: Product; variant: Variant; choose: (sku: string) => void };

export function photos(product: Product, variant: Variant) {
  const paths = gallery(product.id, slug(variant.finish));
  return [paths.main, paths.lifestyle, paths.detail];
}
const views = ["Front", "Lifestyle", "Detail"];
const sizes = "(max-width:760px) 43vw, 22vw";

export function Card({ product, variant, choose, open, navigate, eager, hasSelection }: Selection & { hasSelection: boolean; open: () => void; navigate: () => void; eager: boolean }) {
  const [sample, preview] = useState<Variant>();
  const [hover, setHover] = useState(false);
  const [visited, setVisited] = useState("");
  const [index, setIndex] = useState(0);
  const [missing, setMissing] = useState("");
  const start = useRef({x:0, y:0, moved:false});
  const current = sample ?? variant;
  const images = photos(product, current);
  const position = hover ? 1 : index;
  const secondary = images[position || 1];
  const href = productHref(product.id, product.sized && !hasSelection ? undefined : variant.sku);
  const photoId = "photo-" + product.id;
  return <article className={s.card} data-product={product.id}>
    <div className={s.media} onPointerEnter={e => { if (e.pointerType === "mouse") { setVisited(current.sku); setHover(true); } }}
      onPointerLeave={() => setHover(false)}>
      <Link className={s.photo} href={href} onNavigate={navigate} prefetch={false} aria-label={product.name}
        onPointerDown={e => { start.current = {x:e.clientX, y:e.clientY, moved:false}; }}
        onPointerUp={e => {
          const dx = e.clientX - start.current.x;
          if (e.pointerType === "mouse" || Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(e.clientY - start.current.y)) return;
          start.current.moved = true;
          setIndex(i => (i + (dx < 0 ? 1 : 2)) % images.length);
        }}
        onClick={e => { if (e.detail && start.current.moved) e.preventDefault(); }}>
        <span id={photoId} data-frame="photo">
          <Image fill src={images[0]} alt={product.name + " in " + current.finish} sizes={sizes} loading={eager ? "eager" : "lazy"} />
          {(position !== 0 || visited === current.sku) && secondary !== missing && <Image key={secondary} fill src={secondary} sizes={sizes}
            alt={views[position]} onError={() => setMissing(secondary)} className={s.alternate} data-visible={position !== 0} />}
        </span>
      </Link>
      <button className={s.plus} data-frame-for={photoId} aria-label={"Quick view " + product.name}
        aria-haspopup="dialog" onClick={open}>+</button>
      <button className={s.cycle} aria-label={`Next photo of ${product.name}, ${index+1} of 3`}
        onClick={() => setIndex(i => (i+1)%3)}>
        {views.map((view,i) => <span key={view} data-current={index === i} />)}
      </button>
    </div>
    <div className={s.line}>
      <h2><Link href={href} onNavigate={navigate} prefetch={false} data-frame-for={photoId}>{product.name}</Link></h2>
      <span>{euros(current.priceCents)}</span>
    </div>
    <div className={s.line}>
      <Finishes product={product} variant={variant} preview={preview} choose={sku => { choose(sku); setIndex(0); }} />
      <small>{current.finish}</small>
    </div>
  </article>;
}

export function Preview({product, variant, choose, close, hasSelection}: Selection & {hasSelection: boolean; close: () => void}) {
  const [index,setIndex] = useState(0);
  const images = photos(product, variant);
  return <Surface title="Quick view" kind="quick" close={close}>
    <div className={s.gallery}>
      <div><Image key={images[index]} fill sizes="(max-width:760px) 89vw, (max-width:1200px) 42vw, 510px"
        src={images[index]} alt={`${product.name} in ${variant.finish}, ${views[index]}`} onError={() => setIndex(0)} /></div>
      {images.map((src,i) => <button key={views[i]} aria-label={views[i]} aria-pressed={i===index} onClick={() => setIndex(i)}>
        <Image src={src} width={76} height={76} alt="" />
      </button>)}
    </div>
    <Purchase product={product} variant={variant} hasSelection={hasSelection}
      choose={sku => { setIndex(0); choose(sku); }} onView={close}>
      <div className={s.line}><h3>{product.name}</h3><span aria-live="polite">{euros(variant.priceCents)}</span></div>
    </Purchase>
  </Surface>;
}
