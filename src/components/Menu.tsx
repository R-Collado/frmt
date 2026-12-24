"use client";

import { useRef, useState } from "react";
import styles from "./Navigation.module.css";

export function Menu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <div className={styles.mobile} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} aria-expanded={open} aria-controls="categories"
        onClick={() => setOpen(!open)}>
        <span data-frame>Menu</span>
      </button>
      <div className={styles.panel} id="categories" hidden={!open}>{children}</div>
    </div>
  );
}
