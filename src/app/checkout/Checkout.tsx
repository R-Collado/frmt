"use client";

import { Roll } from "../../components/Roll";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { euros } from "../../catalogue/price";
import { useBag } from "../../components/bag/useBag";
import { save, snapshot } from "../../components/combos/bag";
import type { Product } from "../shop/listing";
import { complete, methods, total, type Method } from "./order";
import { Continue, Lines } from "./Shared";
import s from "./checkout.module.css";

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countries = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW"
  .split(" ").map(code => regions.of(code) ?? code).sort((a,b) => a.localeCompare(b,"en"));

const fields = {
  email: ["Email", "email"],
  name: ["Full name", "name"],
  street: ["Street address", "address-line1"],
  postcode: ["Postcode", "postal-code"],
  city: ["City", "address-level2"],
  country: ["Country", "country-name"],
} as const;
type Field = keyof typeof fields;
type Errors = Partial<Record<Field,string>>;
function validate(id: Field, value: string) {
  if (id === "country") return countries.includes(value) ? "" : "Choose a country.";
  if (!value.trim()) return "Enter your " + fields[id][0].toLowerCase() + ".";
  if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim())) return "Enter a valid email address.";
  return "";
}

const mobile = () => matchMedia("(max-width:760px)").matches;
function watchWidth(refresh: () => void) {
  const media = matchMedia("(max-width:760px)");
  media.addEventListener("change", refresh);
  return () => media.removeEventListener("change", refresh);
}

export function Checkout({items}: {items: Product[]}) {
  const router = useRouter();
  const narrow = useSyncExternalStore(watchWidth, mobile, () => false);
  const {raw, rows, subtotal, count} = useBag(items);
  const [method, select] = useState<Method>("standard");
  const [expanded, expand] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | null>(null);
  const summary = useRef<HTMLElement>(null);
  const hasItems = count > 0;
  const amount = total(subtotal, method);
  const delivery = methods[method];

  useEffect(() => {
    function cancel() {
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
    }
    function interrupt() { cancel(); setBusy(false); }
    window.addEventListener("pagehide", interrupt);
    window.addEventListener("popstate", interrupt);
    return () => {
      cancel();
      window.removeEventListener("pagehide", interrupt);
      window.removeEventListener("popstate", interrupt);
    };
  }, []);

  useEffect(() => {
    const node = summary.current;
    if (!node) return;
    function fit() {
      if (node) node.toggleAttribute("data-fits", node.offsetHeight + 48 <= window.innerHeight);
    }
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    window.addEventListener("resize", fit);
    return () => { observer.disconnect(); window.removeEventListener("resize", fit); };
  }, [hasItems]);

  function field(id: Field) {
    const [label, autoComplete] = fields[id];
    const error = errors[id];
    function check(event: FormEvent<HTMLInputElement | HTMLSelectElement>) {
      const problem = validate(id, event.currentTarget.value);
      setErrors(prev => ({...prev, [id]: problem}));
    }
    const props = {id, name:id, autoComplete, required:true, onBlur:check, onChange:error ? check : undefined,
      "aria-invalid": !!error, "aria-describedby": error ? id + "-error" : undefined};
    return <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      {id === "country" ? <select {...props} defaultValue="">
        <option value="" disabled>Choose country</option>
        {countries.map(country => <option key={country}>{country}</option>)}
      </select> : <input {...props} type={id === "email" ? "email" : "text"} />}
      {error && <span role="alert" id={id + "-error"}>{error}</span>}
    </div>;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || timer.current !== null || !count || !Number.isSafeInteger(amount)) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: Field) => String(data.get(key) ?? "").trim();
    const problems: Errors = {};
    for (const id of Object.keys(fields) as Field[]) {
      const problem = validate(id, value(id));
      if (problem) problems[id] = problem;
    }
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) { form.querySelector<HTMLElement>("#" + first)?.focus(); return; }
    setBusy(true);
    setNotice("");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      if (!form.isConnected || location.pathname !== "/checkout") return;
      if (snapshot() !== raw) {
        setBusy(false);
        setNotice("Your bag changed. Review the order before placing it again.");
        return;
      }
      const rollback = complete(rows, method, amount, {
        name:value("name"), street:value("street"), postcode:value("postcode"), city:value("city"), country:value("country"),
      });
      try { save([]); } catch {
        rollback();
        setBusy(false);
        setNotice("Could not clear your bag. Check browser storage and try again.");
        return;
      }
      router.replace("/checkout/confirmation");
    }, 620);
  }

  if (raw === null) return <p role="status">Loading bag…</p>;
  if (!count && busy) return <p role="status">Placing demo order…</p>;
  const action = <div className={s.action}>
        <p>Demo checkout. No payment required.</p>
        <small>Use fictional details.</small>
        {notice && <p role="alert">{notice}</p>}
        <button data-action data-arrow="right" className={s.primary} disabled={busy || !Number.isSafeInteger(amount)}>
          <span aria-live="polite">{busy ? <span className={s.processing}>Placing demo order<i>…</i></span> : <>Place demo order · <Roll money value={amount} /></>}</span>
          <span aria-hidden>→</span>
        </button>
      </div>;
  return <>
    {!count && <section className={s.empty}><h1>Your bag is empty</h1><Continue /></section>}
    <form hidden={!count} className={s.checkout} noValidate onSubmit={submit} aria-busy={busy}>
    <h1>Checkout</h1>
    <aside ref={summary} className={s.summary} aria-label="Order summary">
      <button type="button" className={s.toggle} aria-expanded={expanded} aria-controls="summary" onClick={() => expand(!expanded)}>
        Order summary (<Roll value={count} />) {expanded ? "−" : "+"}<Roll money value={amount} />
      </button>
      <div id="summary" className={s.panel} data-open={expanded}><div>
        <div className={s.line}><h2>Order summary</h2>
          <button type="button" disabled={busy} aria-haspopup="dialog" onClick={event => {
            event.currentTarget.focus({preventScroll:true});
            window.dispatchEvent(new CustomEvent("frmt-open-bag"));
          }}>Edit bag</button>
        </div>
        <Lines rows={rows} />
        <div className={s.line}>Subtotal <Roll money value={subtotal} /></div>
        <div className={s.line}>{delivery.name} delivery <Roll money value={delivery.cents} /></div>
        <div className={s.total}>Total <Roll money value={amount} /></div>
      </div></div>
      {!narrow && action}
    </aside>
    <div className={s.fields}>
      <fieldset disabled={busy}><legend>Contact</legend>{field("email")}</fieldset>
      <fieldset disabled={busy}><legend>Delivery address</legend>
        {field("name")}{field("street")}
        <div className={s.pair}>{field("postcode")}{field("city")}</div>
        {field("country")}
      </fieldset>
      <fieldset disabled={busy}><legend>Delivery method</legend>
        {(Object.keys(methods) as Method[]).map(id => <label className={s.radio} key={id}>
          <input type="radio" name="delivery" value={id} checked={method === id} onChange={() => select(id)} />
          {methods[id].name} · {methods[id].days}<span>{euros(methods[id].cents)}</span>
        </label>)}
      </fieldset>
    </div>
    {narrow && action}
    </form>
  </>;
}
