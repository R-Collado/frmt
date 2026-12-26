import Link from "next/link";
import Image from "next/image";
import { gallery } from "../../catalogue/gallery";
import { euros } from "../../catalogue/price";
import { label, type Row } from "../../components/bag/row";
import { slug } from "../shop/listing";
import s from "./checkout.module.css";

export function Header({reference, confirmation}: {reference?: string; confirmation?: boolean}) {
  return <header className={s.header}>
    <Link href="/" aria-label="frmt home"><Image data-checkout-logo="" data-frame=""
      src="/images/brand/logo.svg" alt="" width={36} height={36} loading="eager" /></Link>
    {confirmation ? reference && <span>DEMO ORDER / {reference}</span> :
      <Link href="/shop#bag">Back to bag</Link>}
  </header>;
}

export function Lines({rows}: {rows: Row[]}) {
  return <ul className={s.lines}>{rows.map(row =>
    <li key={row.sku}>
      <Image width={72} height={72} sizes="72px" alt=""
        src={gallery(row.product.id, slug(row.variant.finish)).main} />
      <div>{row.product.name}<small>{label(row)} × {row.quantity}</small></div>
      <span>{euros(row.quantity * row.variant.priceCents)}</span>
    </li>)}</ul>;
}

export function Continue() {
  return <Link data-action data-arrow="right" className={s.primary} href="/shop">Continue shopping <span aria-hidden>→</span></Link>;
}
