import Lenis from "lenis";

// Keep the document as the scroll container for sticky elements and scroll timelines.
export function attachSmoothScroll(reduced: MediaQueryList, render: () => void) {
  let lenis: Lenis | undefined;
  const controller = new AbortController();
  const options = { signal: controller.signal };

  function sync() {
    if (reduced.matches || document.hidden || document.querySelector("[data-menu-active]")) {
      lenis?.destroy();
      lenis = undefined;
    } else if (!lenis) {
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1,
        syncTouch: false,
        infinite: false,
        stopInertiaOnNavigate: true,
      });
      lenis.on("scroll", instance => {
        if (instance.isScrolling !== "native") render();
      });
    }
  }

  // Let the browser own hash navigation, focus and history restoration.
  function reset() {
    lenis?.reset();
  }
  document.addEventListener("frmt-restore", reset, options);
  window.addEventListener("popstate", reset, options);
  window.addEventListener("pageshow", reset, options);
  window.addEventListener("hashchange", reset, options);
  document.addEventListener("keydown", event => {
    if (lenis?.isScrolling === "smooth" &&
        ["Tab", "Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
      reset();
    }
  }, options);
  document.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest('a[href*="#"]')) reset();
  }, options);
  document.addEventListener("beforetoggle", event => {
    if (event.target instanceof HTMLDialogElement) reset();
  }, { ...options, capture: true });
  document.addEventListener("frmt-menu", sync, options);
  reduced.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);
  sync();

  return () => {
    controller.abort();
    lenis?.destroy();
  };
}
