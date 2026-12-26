import Link from "next/link";
import { productHref } from "./productHref";
import { Photography, usePhotoHover, useSwipe } from "../../components/Photography";
import { useState } from "react";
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
  const { mounted, events } = usePhotoHover();
  const [index, setIndex] = useState(0);
  const {slide,clear,handlers} = useSwipe(index,setIndex);
  const current = sample ?? variant;
  const images = photos(product, current);
  const position = slide?.index ?? index;
  const href = productHref(product.id, product.sized && !hasSelection ? undefined : variant.sku);
  const photoId = "photo-" + product.id;
  return <article className={s.card} data-product={product.id}>
    <div className={s.media} {...events}>
      <Link className={s.photo} href={href} onNavigate={navigate} prefetch={false} aria-label={product.name} {...handlers}>
        <span id={photoId} data-frame="photo">
          <Photography src={images[position]} fallback={images[0]} sizes={sizes} eager={eager}
            alt={product.name + " in " + current.finish + ", " + views[position]}
            duration={slide ? 320 : 300} hoverSrc={mounted ? images[1] : undefined} slide={slide} clear={clear} />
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
      <Finishes product={product} variant={variant} preview={preview} choose={choose} />
      <small>{current.finish}</small>
    </div>
  </article>;
}

export function Preview({product, variant, choose, close, hasSelection}: Selection & {hasSelection: boolean; close: () => void}) {
  const [index,setIndex] = useState(0);
  const images = photos(product, variant);
  return <Surface title="Quick view" kind="quick" close={close}>
    <div className={s.gallery}>
      <div><Photography fallback={images[0]} sizes="(max-width:760px) 89vw, (max-width:1200px) 42vw, 510px"
        src={images[index]} alt={`${product.name} in ${variant.finish}, ${views[index]}`} /></div>
      {images.map((src,i) => <button key={views[i]} aria-label={views[i]} aria-pressed={i===index} onClick={() => setIndex(i)}>
        <span><Photography src={src} sizes="76px" alt="" fallback={images[0]} /></span>
      </button>)}
    </div>
    <Purchase product={product} variant={variant} hasSelection={hasSelection}
      choose={choose} onView={close}>
      <div className={s.line}><h3>{product.name}</h3><span aria-live="polite">{euros(variant.priceCents)}</span></div>
    </Purchase>
  </Surface>;
}
