"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Navigation.module.css";
import mobile from "./Menu.module.css";

type Phase = "closed" | "open" | "closing";

export function Menu({ children, panel }: { children: ReactNode; panel: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("closed");
  const header = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = phase === "open";
  const mounted = phase !== "closed";

  useLayoutEffect(() => {
    if (!mounted) return;
    const root = header.current!;
    const desktop = matchMedia("(min-width: 931px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    // Keep the header and the single, body-level frame in the same stacking context.
    const background = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== root &&
        !el.inert && !el.matches("script, style, link, .frmt-frame, .frmt-grain")
    );
    background.forEach(el => { el.inert = true; });
    trigger.current?.focus({ preventScroll: true });

    function finish() { setPhase("closed"); }
    function resize() {
      if (!desktop.matches) return;
      finish();
      root.querySelector<HTMLElement>("[data-logo]")?.closest("a")?.focus({ preventScroll: true });
    }
    function motion() {
      if (reduced.matches && !root.hasAttribute("data-open")) finish();
    }
    desktop.addEventListener("change", resize, options);
    reduced.addEventListener("change", motion, options);
    window.addEventListener("popstate", finish, options);
    window.addEventListener("pagehide", finish, options);
    return () => {
      controller.abort();
      background.forEach(el => { el.inert = false; });
    };
  }, [mounted]);

  useLayoutEffect(() => {
    document.dispatchEvent(new Event("frmt-menu"));
    if (phase !== "closing") return;
    // A rapid reversal can cancel the CSS transition before it starts.
    const fallback = window.setTimeout(() => setPhase("closed"), 400);
    return () => clearTimeout(fallback);
  }, [phase]);

  function close() {
    trigger.current?.focus({ preventScroll: true });
    setPhase(matchMedia("(prefers-reduced-motion: reduce)").matches ? "closed" : "closing");
  }

  return (
    <div ref={header} data-site-header="" className={mobile.header} data-open={open ? "" : undefined}
      data-menu-active={mounted ? "" : undefined} data-lenis-prevent={mounted ? "" : undefined}
      role={mounted ? "dialog" : undefined} aria-modal={mounted || undefined}
      aria-label={mounted ? "Site menu" : undefined}
      onClick={event => {
        if (mounted && event.target instanceof Element && event.target.closest("a, [data-drawer-trigger]")) setPhase("closed");
      }}
      onKeyDown={event => {
        if (!mounted) return;
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]"))
          .filter(el => el.offsetWidth && !el.closest("[inert]"));
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey ? event.target === first : event.target === last) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}>
      <nav className={styles.nav} aria-label="Main">
        <button ref={trigger} className={styles.mobile} type="button"
          aria-expanded={open} aria-controls="mobile-menu"
          onClick={() => open ? close() : setPhase("open")}>
          <span aria-hidden={open}>Menu</span>
          <span aria-hidden={!open}>Close</span>
        </button>
        {children}
      </nav>
      <div id="mobile-menu" className={mobile.overlay} inert={!open}>
        <div className={mobile.photo}>
          {mounted && <Image src="/images/editorial/about/studio.webp" alt="" fill
            sizes="100vw" loading="eager" onLoad={event => {
              event.currentTarget.dataset.ready = "";
            }} />}
        </div>
        <div className={mobile.window} data-menu-window="">
          <div className={mobile.panel} data-menu-panel=""
            onTransitionEnd={event => {
              if (phase === "closing" && event.target === event.currentTarget &&
                  event.propertyName === "transform") setPhase("closed");
            }}>
            {mounted && panel}
          </div>
        </div>
      </div>
    </div>
  );
}
