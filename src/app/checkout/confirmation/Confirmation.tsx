"use client";

import Image from "next/image";
import { useMemo, useSyncExternalStore } from "react";
import type { Product } from "../../shop/listing";
import { euros } from "../../../catalogue/price";
import { getReceipt, methods } from "../order";
import { Continue, Header, Lines } from "../Shared";
import s from "../checkout.module.css";

const subscribe = () => () => {};

export function Confirmation({items}: {items: Product[]}) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const order = useMemo(() => ready ? getReceipt(items) : null, [ready, items]);
  const method = order && methods[order.receipt.method];
  const address = order?.address;
  return <main className={s.shell} data-lenis-prevent="">
    <Header confirmation reference={order?.receipt.reference} />
    {!ready ? <p role="status">Loading order…</p> : !order || !method ?
      <section className={s.empty}><h1>No demo order available</h1><Continue /></section> :
      <div className={s.confirm}>
        <div className={s.scene}>
          <Image fill loading="eager" sizes="(max-width:760px) 89vw, 40vw"
            src="/images/combos/morning-ritual.webp" alt="Morning coffee and a ribbed glass in sunlight" />
        </div>
        <section>
          <h1>{address ? "Thank you, " + address.name.split(/\s+/)[0] + "." : "Thank you."}</h1>
          <p>Your demo order is complete.</p>
          <small>No payment or shipment was made.</small>
          <h2>Order details</h2>
          <Lines rows={order.rows} />
          <div className={s.line}>{method.name} delivery · {method.days}<span>{euros(order.receipt.delivery)}</span></div>
          <div className={s.total}>Total <span>{euros(order.receipt.total)}</span></div>
          {address && <div className={s.address}>
            <h2>Delivery address</h2>
            {address.name} · {address.street}, {address.postcode} {address.city}, {address.country}
          </div>}
          <Continue />
        </section>
      </div>}
  </main>;
}
