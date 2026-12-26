"use client";

import { useEffect, useRef } from "react";
import { useStorefrontTravel } from "./storefrontTravel";
import { beginIntro } from "./intro";
import { attachSmoothScroll } from "./smoothScroll";

const smooth = (fraction: number) => {
  const x = Math.max(0, Math.min(1, fraction));
  return x * x * (3 - 2 * x);
};

function targetFor(node: EventTarget | null) {
  if (!(node instanceof Element)) return null;
  const control = node.closest("a, button");
  // Expandable controls release their target on dismissal even if focus stays put.
  const targetId = control?.getAttribute("data-frame-for");
  if (targetId && !control?.hasAttribute("aria-expanded")) return document.getElementById(targetId);
  return control?.querySelector<HTMLElement>("[data-frame]") ?? null;
}

export function Framing() {
  useStorefrontTravel();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = ref.current!;
    const body = document.body;
    const logo = body.querySelector<HTMLElement>("[data-logo]")!;
    const nav = logo.closest("nav")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const portraitLayout = matchMedia("(max-width: 760px)");
    const delay = parseFloat(getComputedStyle(body).getPropertyValue("--return-delay"));
    let hovered: HTMLElement | null = null;
    let pendingFocus: Element | null = null;
    let focused: HTMLElement | null = null;
    let expanded: HTMLElement | null = null;
    let activeRow: HTMLElement | null = null;
    const menu = document.querySelector<HTMLElement>("[data-menu-panel]")!;
    const header = nav.closest("[data-site-header]")!;
    let menuOpen = false;
    let wordmarkVisible = false;
    let previous: HTMLElement | null = null;
    let fade: Animation | undefined;
    let leaving = false;
    let pending = 0;
    let timer: number | undefined;
    let renderedY = -1;
    let previousProgress = -1;
    let previousMobile = portraitLayout.matches;

    let intro: ReturnType<typeof beginIntro>;
    function releaseIntro() {
      intro?.clear();
      intro = undefined;
      // Re-read scroll and the latest pointer/focus target before the next paint.
      schedule();
    }

    function update() {
      pending = 0;
      if (intro) {
        if (intro.tick(performance.now())) {
          schedule();
          return;
        }
        intro.finish();
      }
      if (frame.hasAttribute("data-travel")) {
        fade?.cancel();
        fade = undefined;
        leaving = false;
        previous = pendingFocus = null;
        return;
      }
      // Native tabbing can leave an already onscreen control under the fixed bar.
      const control = pendingFocus;
      pendingFocus = null;
      if (control && control === document.activeElement && !menuOpen &&
          control.closest("main, footer") && !control.closest("dialog, [aria-modal=true]")) {
        const { top, height } = control.getBoundingClientRect();
        const clearance = nav.getBoundingClientRect().bottom + 10;
        if (top < clearance && height <= window.innerHeight - clearance) {
          window.scrollBy({ top: Math.floor(top - clearance), behavior: "instant" });
        }
      }
      renderedY = window.scrollY;
      const track = body.querySelector<HTMLElement>("[data-hero]");
      const photo = track?.querySelector<HTMLElement>("[data-photo]");
      const bounds = track?.getBoundingClientRect();
      // The sticky stage occupies half the track. The other half is scroll travel.
      const p = !bounds || reduced.matches ? 1 : smooth(-bounds.top / (bounds.height / 2));
      if (p !== previousProgress || previousMobile !== portraitLayout.matches) {
        previousMobile = portraitLayout.matches;
        body.style.setProperty("--p", String(p));
        body.toggleAttribute("data-dark-copy", p >= (previousMobile ? .25 : .45));
        previousProgress = p;
      }

      // Read the new crop once, then write the fixed overlay in viewport coordinates.
      const crop = photo?.getBoundingClientRect();
      // Switch at the actual photo edge, including short viewports with a minimum bar height.
      const barHeight = nav.offsetHeight;
      const onPaper = !crop || p === 1 || crop.top >= barHeight / 2;
      // Fade the rule through the crop edge and bring it back on clear paper.
      const divider = !crop || p === 1 ? 1 : onPaper
        ? smooth((crop.top - barHeight - 4) / 12)
        : smooth((.5 - crop.top / barHeight) / .2);
      const wordmark = portraitLayout.matches && p === 1
        ? body.querySelector<HTMLElement>("[data-wordmark]") : null;
      const markRect = wordmark?.getBoundingClientRect();
      const viewport = window.visualViewport;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? innerHeight);
      // Allow the corners to clear the viewport before transferring. Keep them
      // with the artwork through small reversals and disclosure height changes.
      if (markRect && markRect.height > 0) {
        const visibleHeight = Math.min(markRect.bottom, viewportBottom - 10)
          - Math.max(markRect.top, viewportTop + barHeight + 10);
        wordmarkVisible = visibleHeight >= markRect.height * (wordmarkVisible ? .65 : .95);
      } else {
        wordmarkVisible = false;
      }
      const checkoutLogo = body.querySelector<HTMLElement>("[data-checkout-logo]");
      const idle = checkoutLogo ?? (wordmark && wordmarkVisible ? wordmark
        : photo && p > .46 && crop && crop.bottom > 0 ? photo : logo);
      const thumb = menuOpen ? menu.querySelector<HTMLElement>("[data-menu-thumb]") : null;
      const drawer = frame.closest("[data-drawer]");
      const interaction = !drawer && expanded?.offsetWidth ? expanded
        : focused?.offsetWidth ? focused : hovered?.offsetWidth ? hovered : null;
      const row = portraitLayout.matches && interaction ? interaction.closest<HTMLElement>("[data-frame-row]") : null;
      if (row !== activeRow) {
        activeRow?.removeEventListener("scroll", schedule);
        activeRow = row;
        activeRow?.addEventListener("scroll", schedule, { passive: true });
      }
      const cardRect = row && interaction ? interaction.getBoundingClientRect() : null;
      const outside = cardRect && (cardRect.right <= 0 || cardRect.left >= innerWidth);
      const target = thumb ? (interaction && menu.contains(interaction) ? interaction : thumb)
        : outside ? idle : interaction ?? idle;
      const transferring = !!thumb || !!previous?.closest("[data-menu-row]");
      const visibility = String(divider);
      if (nav.style.getPropertyValue("--divider") !== visibility) {
        nav.style.setProperty("--divider", visibility);
      }
      nav.toggleAttribute("data-paper", onPaper);
      nav.toggleAttribute("data-solid", p === 1);
      if (drawer && (!drawer.contains(target) || target.closest("[inert]") || drawer.getAttribute("data-closing") === "true")) {
        frame.style.visibility = "hidden";
        previous = null;
        return;
      }
      const switchingLogo = !transferring && previous && previous !== target && (previous === logo || target === logo);
      if ((reduced.matches || transferring) && fade) {
        fade?.cancel();
        fade = undefined;
        leaving = false;
      }
      if (switchingLogo && !reduced.matches) {
        // Keep the frame in place until invisible, then measure the latest target.
        if (!leaving) {
          const opacity = getComputedStyle(frame).opacity;
          fade?.cancel();
          leaving = true;
          fade = frame.animate([{ opacity }, { opacity: 0 }], { duration: 80, fill: "forwards" });
          fade.onfinish = schedule;
          return;
        }
        if (fade?.playState !== "finished") return;
      }
      if (leaving) {
        const opacity = getComputedStyle(frame).opacity;
        leaving = false;
        fade?.cancel();
        fade = frame.animate(
          [{ opacity }, { opacity: 1 }],
          { duration: 120, delay: switchingLogo ? 40 : 0, fill: "backwards" },
        );
      }
      const rect = target === wordmark && markRect ? markRect
        : target === photo && crop ? crop
        : target === interaction && cardRect ? cardRect : target.getBoundingClientRect();
      const windowTop = thumb ? menu.parentElement!.getBoundingClientRect().top : 0;
      let top = rect.top;
      if (thumb) {
        // Use the resting row coordinates while the panel and row transform independently.
        const row = target.parentElement!;
        top = windowTop + row.offsetTop + target.offsetTop - menu.scrollTop;
      }
      const gap = target === wordmark ? 10
        : target === photo ? Math.min(14, innerWidth * .012 + 4) * smooth((p - .46) / .51)
        : target.dataset.frame === "photo" ? 3 : 6;
      if (target !== previous || !transferring || reduced.matches) {
        frame.classList.toggle("move", !!previous && previous !== target && !switchingLogo && !reduced.matches);
        frame.toggleAttribute("data-menu-move", transferring);
      }
      const clip = drawer?.querySelector("[data-drawer-scroll]")?.getBoundingClientRect();
      frame.style.visibility = (clip && (top < clip.top || rect.bottom > clip.bottom)) ||
        (thumb && (top < windowTop || top > innerHeight))
        ? "hidden" : "";
      frame.toggleAttribute("data-wordmark-frame", target === wordmark);
      frame.toggleAttribute("data-photo", target === photo);
      frame.style.transform = "translate3d(" + (rect.left - gap) + "px," + (top - gap) + "px,0)";
      frame.style.width = rect.width + gap * 2 + "px";
      frame.style.height = rect.height + gap * 2 + "px";
      previous = target;
      // Track a moving thumbnail during the drawer and results transitions.
      if (drawer && drawer.getAnimations({ subtree: true }).some(a => a.playState === "running" && a.effect instanceof KeyframeEffect && a.effect.target !== frame)) {
        schedule();
      }
    }

    function schedule() {
      if (!pending && !document.hidden) pending = requestAnimationFrame(update);
    }

    function menuChange() {
      menuOpen = header.hasAttribute("data-open");
      hovered = focused = null;
      clearTimeout(timer);
      schedule();
    }

    function pointer(event: PointerEvent) {
      if (menuOpen) {
        if (event.type === "pointerdown") focused = null;
        const node = event.type === "pointerover" || event.type === "pointerdown"
          ? event.target : event.relatedTarget;
        hovered = node instanceof Element
          ? node.closest("[data-menu-row]")?.querySelector<HTMLElement>("[data-frame]") ?? null
          : null;
        schedule();
        return;
      }
      if (event.pointerType === "touch") return;
      const next = targetFor(event.type === "pointerover" ? event.target : event.relatedTarget);
      clearTimeout(timer);
      if (next === hovered) return;
      if (next || reduced.matches) {
        hovered = next;
        schedule();
      } else {
        timer = window.setTimeout(() => { hovered = null; schedule(); }, delay);
      }
    }

    function focus(event: FocusEvent) {
      pendingFocus = event.type === "focusin" && event.target instanceof Element &&
        event.target.matches(":focus-visible") ? event.target : null;
      focused = targetFor(pendingFocus);
      schedule();
    }

    function visibility() {
      body.toggleAttribute("data-paused", document.hidden);
      schedule();
    }

    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    // Lenis emits after writing the native scroll position. Paint in that same
    // frame, ignoring the subsequent browser event for an already rendered offset.
    const detachScroll = attachSmoothScroll(reduced, () => {
      if (renderedY === window.scrollY) return;
      cancelAnimationFrame(pending);
      update();
    });
    window.addEventListener("scroll", () => {
      if (renderedY !== window.scrollY) schedule();
    }, options);
    window.addEventListener("resize", schedule, options);
    window.visualViewport?.addEventListener("resize", schedule, options);
    reduced.addEventListener("change", schedule, options);
    document.addEventListener("visibilitychange", visibility, options);
    document.addEventListener("frmt-travel-end", schedule, options);
    document.addEventListener("frmt-menu", menuChange, options);
    document.addEventListener("scroll", event => {
      if (event.target instanceof Element && event.target.hasAttribute("data-drawer-scroll")) schedule();
    }, { ...options, capture: true });
    menu.addEventListener("scroll", () => {
      frame.classList.remove("move");
      schedule();
    }, options);
    document.addEventListener("pointerdown", event => {
      if (menuOpen && event.pointerType === "touch") pointer(event);
    }, options);
    document.addEventListener("pointerover", pointer, options);
    document.addEventListener("pointerout", pointer, options);
    document.addEventListener("focusin", focus, options);
    document.addEventListener("focusout", focus, options);
    document.fonts.addEventListener("loadingdone", schedule, options);
    const observer = new ResizeObserver(schedule);
    observer.observe(body);
    observer.observe(menu);
    // Touch and Escape can change the active thumbnail without a pointer or focus event.
    let release: number | undefined;
    const mounts = new MutationObserver(changes => {
      for (const change of changes) {
        if (change.type !== "attributes" || !(change.target instanceof Element)) continue;
        const id = change.target.getAttribute("data-frame-for");
        if (!id) continue;
        if (change.target.getAttribute("aria-expanded") === "true") {
          clearTimeout(release);
          expanded = document.getElementById(id);
        } else if (expanded?.id === id) {
          clearTimeout(release);
          release = window.setTimeout(() => {
            expanded = null;
            schedule();
          }, reduced.matches ? 0 : delay);
        }
      }
      if (!expanded?.isConnected) expanded = null;
      schedule();
    });
    mounts.observe(body, { childList: true, subtree: true, attributeFilter: ["aria-expanded"] });
    document.addEventListener("frmt-intro-end", releaseIntro, options);
    intro = beginIntro(frame, logo);
    visibility();
    return () => {
      // A Strict Mode remount resumes from the parser timestamp.
      intro?.clear();
      detachScroll();
      activeRow?.removeEventListener("scroll", schedule);
      controller.abort();
      observer.disconnect();
      mounts.disconnect();
      clearTimeout(release);
      cancelAnimationFrame(pending);
      fade?.cancel();
      clearTimeout(timer);
    };
  }, []);

  return <div ref={ref} className="frmt-frame" aria-hidden="true" />;
}
