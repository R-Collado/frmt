import { useLayoutEffect, useRef, type KeyboardEventHandler, type ReactNode } from "react";
import s from "./shop.module.css";

export function Surface({ title, kind, close, children, onKeyDown }: {
  title: string; kind: "filters" | "sort" | "quick" | "zoom"; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>; close: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    function fit() {
      if (kind === "sort" && trigger instanceof HTMLElement) {
        const rect = trigger.getBoundingClientRect();
        dialog.style.setProperty("--top", rect.bottom + "px");
        dialog.style.setProperty("--right", innerWidth - rect.right + "px");
      }
      const view = window.visualViewport;
      if (view) dialog.style.setProperty("--available", view.height + "px");
    }
    fit();
    dialog.showModal();
    const dismiss = () => dialog.requestClose();
    window.addEventListener("popstate", dismiss);
    window.visualViewport?.addEventListener("resize", fit);
    return () => {
      window.visualViewport?.removeEventListener("resize", fit);
      window.removeEventListener("popstate", dismiss);
      dialog.close();
    };
  }, [kind]);
  return <dialog ref={ref} onKeyDown={onKeyDown} aria-label={title} className={s.surface} data-kind={kind}
    data-lenis-prevent="" onCancel={close} onClick={event => {
      if (event.target !== ref.current) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
    }}>
    <div className={s.head}><h2>{title}</h2><button aria-label="Close" onClick={close}>×</button></div>
    {children}
  </dialog>;
}
