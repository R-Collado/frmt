const progress = (t: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (t - start) / (end - start)));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = (p: number) => p * p * (3 - 2 * p);

// Framing calls this on its own RAF. While active, only this timeline writes
// the shared corners. No scaled stroke, extra frame or second hero image.
export function beginIntro(frame: HTMLElement, logo: HTMLElement) {
  const marker = document.querySelector<HTMLElement>("script[data-opening]");
  if (!marker) return;
  const finish = () => marker.dispatchEvent(new Event("finish"));
  const photo = document.querySelector<HTMLElement>("[data-hero] [data-photo]");
  const image = photo?.querySelector("img");
  const nav = logo.closest("nav");
  if (!photo || !image || !nav || scrollY || location.hash) {
    finish();
    return;
  }
  const start = Number(marker.dataset.opening);
  const bounds = photo.getBoundingClientRect();
  const size = Math.min(82, Math.max(64, bounds.width * .15));
  const x = (bounds.width - size) / 2;
  const y = (bounds.height - size) / 2;
  // Mobile browsers dispatch a viewport resize during initial parsing.
  // Only react to subsequent changes once the stage has been measured.
  window.addEventListener("resize", finish, { once: true });
  let target = logo.getBoundingClientRect();
  let returning = false;
  let delay = 0;
  let ready = false;
  image.decode().then(() => { ready = true; }, () => {
    if (!image.naturalWidth) finish();
    else ready = true;
  });

  function clear() {
    window.removeEventListener("resize", finish);
    photo?.style.removeProperty("--window");
    photo?.style.removeProperty("--zoom");
    photo?.style.removeProperty("--brand");
    photo?.parentElement?.style.removeProperty("--copy");
    nav?.style.removeProperty("--reveal");
  }

  return { clear, finish, tick(now: number) {
    const elapsed = now - start;
    if (!marker.isConnected || !marker.hasAttribute("data-opening") || scrollY || document.hidden) return false;
    // Hold the logo only for a bounded decode delay, never hold input.
    if (!ready && elapsed > 400) {
      if (elapsed >= 800) return false;
      delay = elapsed - 400;
    }
    const t = elapsed - delay;
    if (t >= 1860) return false;
    if (!returning && t >= 1150) {
      target = logo.getBoundingClientRect();
      returning = true;
    }
    const dissolve = ease(progress(t, 400, 620));
    const expand = 1 - Math.pow(1 - Math.pow(progress(t, 550, 1230), 1.65), 2.6);
    const back = 1 - Math.pow(1 - ease(progress(t, 1150, 1860)), 1.65);
    const insetX = x * (1 - expand);
    const insetY = y * (1 - expand);
    const gap = mix(7, -5, expand);
    const left = mix(bounds.left + insetX - gap, target.left - 6, back);
    const top = mix(bounds.top + insetY - gap, target.top - 6, back);
    const width = mix(bounds.width - 2 * (insetX - gap), target.width + 12, back);
    const height = mix(bounds.height - 2 * (insetY - gap), target.height + 12, back);
    photo.style.setProperty("--window", "inset(" + insetY + "px " + insetX + "px)");
    photo.style.setProperty("--zoom", String(1.09 - .09 * expand));
    photo.style.setProperty("--brand", String(1 - dissolve));
    photo.parentElement?.style.setProperty("--copy", String(ease(progress(t, 965, 1250))));
    nav.style.setProperty("--reveal", String(ease(progress(t, 965, 1250))));
    frame.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    frame.style.width = width + "px";
    frame.style.height = height + "px";
    return true;
  }};
}
