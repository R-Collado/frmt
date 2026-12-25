"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./About.module.css";

export function AboutReveal({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root || !("IntersectionObserver" in window) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      root.dataset.entered = "true";
      observer.disconnect();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className={styles.about} aria-labelledby="about-title">
      {children}
    </section>
  );
}
