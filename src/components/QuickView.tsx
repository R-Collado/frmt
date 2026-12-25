"use client";

import { useId, useRef, type ReactNode } from "react";
import styles from "./ProductGrid.module.css";

type QuickViewProps = {
  name: string;
  children: ReactNode;
  details: ReactNode;
};

export function QuickView({ name, children, details }: QuickViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  return (
    <>
      <button className={styles.card} type="button" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog data-lenis-prevent="" className={styles.dialog} ref={dialog} aria-labelledby={title}>
        <form method="dialog"><button>Close</button></form>
        <h2 id={title}>{name}</h2>
        {details}
      </dialog>
    </>
  );
}
