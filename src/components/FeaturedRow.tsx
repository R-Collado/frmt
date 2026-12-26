"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ProductGrid.module.css";

export function FeaturedRow({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = list.current!;
    const bar = indicator.current!;
    let pending = 0;
    let extent = 0;
    let range = 0;

    function paint() {
      pending = 0;
      const left = Math.max(0, Math.min(row.scrollLeft, range));
      bar.style.setProperty("--offset", (100 * left / extent) + "%");
    }

    function measure() {
      const width = row.clientWidth;
      extent = row.scrollWidth;
      range = extent - width;
      bar.hidden = range <= 0;
      if (range > 0) {
        bar.style.setProperty("--fraction", String(width / extent));
        schedule();
      }
    }

    function schedule() {
      if (!pending) pending = requestAnimationFrame(paint);
    }

    function reveal(event: FocusEvent) {
      const button = event.target;
      if (range <= 0 || !(button instanceof HTMLButtonElement) || !button.matches(":focus-visible")) return;
      const card = button.getBoundingClientRect();
      const bounds = row.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(row).paddingLeft);
      if (card.left < bounds.left + inset || card.right > bounds.right - inset) {
        row.scrollLeft += card.left - bounds.left - inset;
      }
    }

    const observer = new ResizeObserver(measure);
    observer.observe(row);
    for (const card of row.children) observer.observe(card);
    row.addEventListener("scroll", schedule, { passive: true });
    row.addEventListener("focusin", reveal);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", schedule);
      row.removeEventListener("focusin", reveal);
      cancelAnimationFrame(pending);
    };
  }, []);

  return (
    <>
      <ul ref={list} className={styles.grid} aria-labelledby="featured-title" data-frame-row="" data-lenis-prevent-horizontal="">
        {children}
      </ul>
      <div ref={indicator} className={styles.progress} aria-hidden="true" />
    </>
  );
}
