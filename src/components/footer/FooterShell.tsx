"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Footer.module.css";

export function FooterShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = ref.current!;
    const header = document.querySelector("[data-site-header] nav");
    const viewport = window.visualViewport;
    const mobile = matchMedia("(max-width: 760px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    function fit() {
      const available = Math.min(innerHeight, viewport?.height ?? innerHeight);
      const fits = !mobile.matches && footer.offsetHeight + (header?.clientHeight ?? 0) <= available;
      footer.toggleAttribute("data-fits", fits);
    }

    const resize = new ResizeObserver(fit);
    resize.observe(footer);
    if (header) resize.observe(header);
    viewport?.addEventListener("resize", fit);
    window.addEventListener("resize", fit);
    fit();

    const entrance = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      entrance.disconnect();
      if (mobile.matches && !reduced.matches) footer.dataset.enter = "";
    }, { rootMargin: "0px 0px 48px" });
    entrance.observe(footer);
    return () => {
      entrance.disconnect();
      resize.disconnect();
      viewport?.removeEventListener("resize", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);

  return <footer ref={ref} className={styles.footer}>{children}</footer>;
}
