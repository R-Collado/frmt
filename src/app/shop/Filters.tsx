import { Roll } from "../../components/Roll";
import { useState } from "react";
import { categories } from "../../catalogue/categories";
import { empty, listing, problem, swatches, toggle, type Query, type Product } from "./listing";
import { Surface } from "./Surface";
import s from "./shop.module.css";

export function Filters({ query, products, commit, close }: {
  query: Query; products: Product[]; commit: (next: Query) => void; close: () => void;
}) {
  const [draft, set] = useState(query);
  const error = problem(draft);
  const count = error ? 0 : listing(products, draft).length;
  function flip(group: "category" | "finish", value: string) {
    set({ ...draft, [group]: toggle(draft[group], value) });
  }
  return <Surface title="Filters" kind="filters" close={close}>
    <form className={s.filters} onSubmit={event => {
      event.preventDefault();
      if (!error) commit(draft);
    }}>
      <div className={s.scroll}>
        <details open>
          <summary>Category</summary>
          <div className={s.choices}>
            {categories.map(c => <button key={c.slug} type="button" aria-pressed={draft.category.includes(c.slug)}
              onClick={() => flip("category", c.slug)}>{c.label}<span aria-hidden="true">{c.label}</span></button>)}
          </div>
        </details>
        <details open>
          <summary>Price</summary>
          <div className={s.bounds}>
            {(["min","max"] as const).map(key => <label key={key}>{key}
              <span>€<input aria-label={key === "min" ? "Minimum EUR" : "Maximum EUR"} inputMode="decimal"
                aria-invalid={!!error} aria-describedby={error ? "price-error" : undefined}
                value={draft[key]} placeholder={key === "min" ? "0" : "Any"}
                onChange={event => set({ ...draft, [key]: event.target.value })} /></span>
            </label>)}
          </div>
          {error && <p role="alert" id="price-error">{error}</p>}
        </details>
        <details open>
          <summary>Finish</summary>
          <div className={s.dots}>
            {Object.entries(swatches).map(([name, color]) => <button type="button" key={name}
              aria-label={name} title={name} aria-pressed={draft.finish.includes(name)}
              onClick={() => flip("finish", name)}><span style={{ backgroundColor: color }} /></button>)}
          </div>
          <div>{draft.finish.join(", ")}</div>
        </details>
      </div>
      <div className={s.actions}>
        <button type="button" data-retrace className={s.link} onClick={() => set({ ...empty, q: query.q, sort: query.sort })}>Clear all</button>
        <button data-action data-arrow="right" className={s.primary} disabled={!!error}><span aria-live="polite">
          {error ? "Check price" : <>Show <Roll value={count} /> object{count === 1 ? "" : "s"}</>}</span><span aria-hidden>→</span></button>
      </div>
    </form>
  </Surface>;
}
