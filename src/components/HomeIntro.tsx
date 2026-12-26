// Parser-only gate: internal App Router navigations must never start the intro.
// Install passive escape routes and a hard deadline before enabling any CSS.
const gate = `(() => {
  try {
    const marker = document.currentScript;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const navigation = performance.getEntriesByType("navigation")[0];
    if (!marker || document.readyState !== "loading" || location.pathname !== "/" ||
        location.hash || scrollY || document.hidden || motion.matches ||
        navigation?.type === "back_forward") return;
    const controller = new AbortController();
    const options = {capture:true, passive:true, signal:controller.signal};
    const deadline = setTimeout(stop, 2400);
    function stop() {
      controller.abort();
      clearTimeout(deadline);
      marker.removeAttribute("data-opening");
      document.dispatchEvent(new Event("frmt-intro-end"));
    }
    for (const type of ["wheel","scroll","pointerdown","touchstart","keydown","click",
        "pagehide","popstate","hashchange","orientationchange","visibilitychange"]) {
      window.addEventListener(type, stop, options);
    }
    motion.addEventListener("change", stop, options);
    marker.addEventListener("finish", stop, options);
    marker.dataset.opening = performance.now();
  } catch {}
})();`;

export function HomeIntro() {
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: gate }} />;
}
