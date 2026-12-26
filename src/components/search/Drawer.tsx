import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import s from "./search.module.css";

export function Drawer({ onClosed, children, dismiss, closing, finish, labelledBy }: {
  onClosed: () => void; children: ReactNode; labelledBy: string; dismiss: () => void; closing: boolean; finish: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const viewport = window.visualViewport;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    function fit() {
      if (!viewport) return;
      dialog.style.setProperty("--height", viewport.height + "px");
      dialog.style.setProperty("--offset", viewport.offsetTop + "px");
    }
    fit();
    viewport?.addEventListener("resize", fit, options);
    viewport?.addEventListener("scroll", fit, options);
    window.addEventListener("popstate", finish, options);
    window.addEventListener("pagehide", finish, options);
    // A native modal is above every body-level overlay. Borrow the existing frame.
    const frame = document.querySelector<HTMLElement>(".frmt-frame")!;
    const anchor = frame.nextSibling;
    frame.style.visibility = "hidden";
    dialog.append(frame);
    dialog.showModal();
    dialog.querySelector("input")?.focus({ preventScroll: true });
    document.dispatchEvent(new Event("frmt-menu"));
    return () => {
      controller.abort();
      dialog.close();
      frame.style.visibility = "hidden";
      document.body.insertBefore(frame, anchor?.parentNode === document.body ? anchor : null);
      document.dispatchEvent(new Event("frmt-menu"));
    };
  }, [finish]);

  useLayoutEffect(() => {
    if (!closing) return;
    const panel = ref.current!.firstElementChild!;
    let active = true;
    Promise.allSettled(panel.getAnimations().map(a => a.finished)).then(() => {
      if (active) onClosed();
    });
    return () => { active = false; };
  }, [closing, onClosed]);

  return createPortal(
    <dialog ref={ref} data-drawer="" data-closing={closing} className={s.drawer}
      aria-labelledby={labelledBy} data-lenis-prevent=""
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button:enabled,input:enabled,a[href]")).filter(el => !el.closest("[inert]"));
        const first = controls[0], last = controls[controls.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className={s.panel}>{children}</div>
    </dialog>, document.body
  );
}
