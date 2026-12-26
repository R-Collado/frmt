const ease = "cubic-bezier(.22,.68,.22,1)";
const motion = () => matchMedia("(prefers-reduced-motion: reduce)");
let active: ReturnType<typeof capture>;

export function cancelTravel() {
  active?.stop();
  active = undefined;
}

export function bounds(rect: DOMRect, gap = 0) {
  return {
    transform: `translate3d(${rect.left-gap}px,${rect.top-gap}px,0)`,
    width: rect.width + gap*2 + "px", height: rect.height + gap*2 + "px",
  };
}

function visible(rect: DOMRect) {
  return rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight;
}

// Snapshot decoded pixels only. The canvas keeps its intrinsic aspect ratio
// while the clipping box changes shape, including during a hover crossfade.
export function snapshot(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas unavailable");
  context.drawImage(image, 0, 0);
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover";
  canvas.style.objectPosition = getComputedStyle(image).objectPosition;
  return canvas;
}

export function depart(source: HTMLElement | null, reverse: boolean) {
  cancelTravel();
  if (!source || motion().matches || document.querySelector("dialog:modal")) return;
  try { active = capture(source, reverse); } catch { cancelTravel(); }
}

function capture(source: HTMLElement, reverse: boolean) {
  const frame = document.querySelector<HTMLElement>(".frmt-frame");
  const logo = document.querySelector("[data-logo]");
  const main = source.closest("main");
  const [image, alternate] = source.querySelectorAll("img");
  const from = source.getBoundingClientRect();
  if (!frame || !logo || !main || !image?.naturalWidth || !visible(from)) return;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;left:0;top:0;z-index:10;overflow:hidden;pointer-events:none";
  Object.assign(layer.style, bounds(from));
  layer.append(snapshot(image));
  const opacity = alternate?.naturalWidth ? Number(getComputedStyle(alternate).opacity) : 0;
  if (opacity) {
    const overlay = snapshot(alternate);
    overlay.style.opacity = String(opacity);
    layer.append(overlay);
  }
  const start = frame.getBoundingClientRect();
  const controller = new AbortController();
  const { signal } = controller;
  const animations: Animation[] = [];
  let raf = 0;
  const deadline = window.setTimeout(stop, 2000);
  function stop() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(deadline);
    cancelAnimationFrame(raf);
    animations.forEach(a => a.cancel());
    layer.remove();
    frame?.removeAttribute("data-travel");
    document.dispatchEvent(new Event("frmt-travel-end"));
    if (active?.stop === stop) active = undefined;
  }
  function play(el: Element, frames: Keyframe[], duration: number, delay = 0) {
    const animation = el.animate(frames, { duration, delay, easing: ease, fill:"both" });
    animations.push(animation);
    return animation;
  }
  function reveal(el: Element, delay: number, duration: number, lift = 0) {
    play(el, [{ opacity:0, transform:`translateY(${lift}px)` }, { opacity:1, transform:"none" }], duration, delay);
  }
  try {
    for (const event of ["pointerdown","keydown","wheel","touchstart","resize","pagehide"]) {
      window.addEventListener(event, stop, { signal, capture:true, passive:true });
    }
    motion().addEventListener("change", stop, { signal });
    document.body.append(layer);
    frame.setAttribute("data-travel", "");
    frame.classList.remove("move");
    frame.getAnimations().forEach(a => a.cancel());
    frame.style.visibility = "";
    play(frame, [bounds(start), bounds(from,3)], reverse ? 125 : 80);
    play(source, [{opacity:0},{opacity:0}], 1);
    play(main, [{opacity:1},{opacity:0}], reverse ? 200 : 240);
  } catch { stop(); return; }

  function arrive(target: HTMLElement) {
    const page = target.closest("main");
    const photo = target.querySelector("img");
    if (!page || !photo || !frame || !logo) return stop();
    const hidden = play(target, [{opacity:0},{opacity:0}], 1);
    if (reverse) reveal(page, 180, 300);
    else {
      page.querySelectorAll("[data-enter]").forEach(el => reveal(el,220,290,10));
      page.querySelectorAll("[data-gallery] > button").forEach((el,i) => {
        if (i) reveal(el,320+(i-1)*55,275);
      });
      const panel = page.querySelector("[data-purchase]");
      if (panel) reveal(panel,440,300,12);
    }
    let returned = false;
    let landed = false;
    let decoded = false;
    function exchange() {
      if (!landed || !decoded || signal.aborted) return;
      hidden.cancel();
      play(layer,[{opacity:1},{opacity:0}],90).onfinish = () => {
        layer.remove();
        if (returned) stop();
      };
    }
    if (photo.loading === "lazy") photo.loading = "eager";
    photo.decode().then(() => { decoded = true; exchange(); }).catch(stop);
    raf = requestAnimationFrame(() => {
      if (signal.aborted) return;
      const to = target.getBoundingClientRect();
      const home = logo.getBoundingClientRect();
      if (!target.isConnected || !visible(to)) return stop();
      const delay = reverse ? 110 : 0;
      const duration = reverse ? 390 : 560;
      const end = delay + duration;
      play(layer,[bounds(from),bounds(to)],duration,delay).onfinish = () => {
        landed = true;
        exchange();
      };
      if (opacity) play(layer.lastElementChild!,[{opacity},{opacity:0}],300,delay);
      // Backwards fill would override the earlier frame movement during its delay.
      const track = play(frame,[bounds(from,3),bounds(to,3)],duration,delay);
      track.effect?.updateTiming({fill:"forwards"});
      const homeward = play(frame,[bounds(to,3),bounds(home,6)],reverse ? 255 : 270,end+10);
      homeward.effect?.updateTiming({fill:"forwards"});
      homeward.onfinish = () => {
        returned = true;
        if (!layer.isConnected) stop();
      };
    });
  }
  return { stop, arrive, reverse };
}

export function enterPage(target: HTMLElement | null, reverse: boolean) {
  if (active && target && active.reverse === reverse) {
    try { active.arrive(target); return; } catch { cancelTravel(); }
  }
  cancelTravel();
  if (!motion().matches && !location.hash) {
    document.querySelector("main")?.animate?.([{opacity:0},{opacity:1}], {duration:240,easing:ease});
  }
}
