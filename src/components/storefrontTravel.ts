import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { cancelTravel, depart, enterPage } from "./photoTravel";

type Selection = Record<string,string>;
type Origin = {
  key: string; id: string; url: string; y: number; selected: Selection;
  scope: string; focus: boolean;
};

// Only the token lives in history. Reloads and direct visits have no origin.
const entries = new Map<string,Origin>();
let opening: Origin | undefined;
let current: Origin | undefined;
let returning: Origin | undefined;
const card = (id: string) => document.getElementById("photo-" + id);
const gallery = () => document.querySelector<HTMLElement>("[data-gallery] > button");
const url = () => location.pathname + location.search;

function tag(origin: Origin) {
  history.replaceState({...history.state, frmtOrigin:origin.key}, "");
}

export function openProduct(id: string, selected: Selection, scope: string) {
  const photo = card(id);
  const origin = {
    key: crypto.getRandomValues(new Uint32Array(2)).join("-"), id, selected, scope, url:url(), y:scrollY,
    focus: !!photo?.closest("article")?.querySelector("a:focus-visible"),
  };
  try { tag(origin); } catch { return; }
  if (entries.size >= 24) entries.delete(entries.keys().next().value!);
  entries.set(origin.key,origin);
  opening = origin;
  depart(photo,false);
}

export function backToCatalogue(event: {preventDefault(): void}, href?: string) {
  if (current && (!href || href === current.url) && current.key === history.state?.frmtOrigin && history.length > 1) {
    event.preventDefault();
    history.back();
  }
}

export function restoredColours(): Selection {
  return returning?.selected ?? {};
}

function pop(event: PopStateEvent) {
  cancelTravel();
  opening = returning = undefined;
  const entry = entries.get(event.state?.frmtOrigin);
  if (!entry || location.hash) return;
  if (current === entry && url() === entry.url) {
    returning = entry;
    const sku = document.querySelector<HTMLElement>("[data-purchase]")?.dataset.sku;
    if (sku) entry.selected = {...entry.selected, [entry.scope + entry.id]:sku};
    depart(gallery(),true);
  } else if (location.pathname === "/shop/" + entry.id) {
    opening = entry;
  }
}

function position(y: number) {
  window.scrollTo({top:y,behavior:"instant"});
  document.dispatchEvent(new Event("frmt-restore"));
}

export function useStorefrontTravel() {
  const path = usePathname();
  const previous = useRef(path);
  useLayoutEffect(() => {
    window.addEventListener("popstate",pop,true);
    return () => {
      window.removeEventListener("popstate",pop,true);
      cancelTravel();
    };
  },[]);
  useLayoutEffect(() => {
    const last = previous.current;
    if (last === path) return;
    previous.current = path;
    const origin = returning;
    current = opening && path === "/shop/" + opening.id ? opening : undefined;
    opening = returning = undefined;
    if (last.startsWith("/checkout") || path.startsWith("/checkout") || location.hash) {
      cancelTravel();
      return;
    }
    if (current) {
      try { tag(current); } catch { current = undefined; }
      position(0);
      enterPage(gallery(),false);
    } else if (origin && url() === origin.url) {
      position(origin.y);
      const photo = card(origin.id);
      if (origin.focus) photo?.closest("a")?.focus({preventScroll:true});
      enterPage(photo,true);
    } else enterPage(null,false);
  },[path]);
}
