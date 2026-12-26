import { useLayoutEffect, useRef } from "react";
import { bounds, snapshot } from "../../../components/photoTravel";
import { Photography } from "../../../components/Photography";
import s from "./details.module.css";

type Props = {
  source: HTMLButtonElement; src:string; alt:string; index:number;
  step:(delta:number)=>void; close:()=>void;
};

export function Viewer({source,src,alt,index,step,close}:Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const dismiss = useRef(close);
  useLayoutEffect(() => {
    const dialog = modal.current!;
    const box = photo.current!;
    const shade = dialog.querySelector<HTMLElement>("[data-shade]")!;
    const frame = document.querySelector<HTMLElement>(".frmt-frame")!;
    const parent = frame.parentNode!;
    const sibling = frame.nextSibling;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const image = source.querySelector("img");
    let preview: HTMLCanvasElement | undefined;
    if (image?.naturalWidth) {
      try {
        preview = snapshot(image);
        preview.style.zIndex = "-1";
        box.prepend(preview);
      } catch { /* The responsive image can render without a preview. */ }
    }
    const original = source.getBoundingClientRect();
    dialog.showModal();
    frame.setAttribute("data-travel","");
    frame.classList.remove("move");
    frame.getAnimations().forEach(a=>a.cancel());
    dialog.append(frame);
    frame.style.visibility = "";
    const hidden = source.animate([{opacity:0},{opacity:0}],{duration:1,fill:"both"});
    let closing = false;
    const animations:Animation[] = [];
    function reset() {
      animations.splice(0).forEach(a=>a.cancel());
      if (closing) { close(); return; }
      Object.assign(frame.style,bounds(box.getBoundingClientRect(),3));
    }
    function run(from:DOMRect,to:DOMRect,opacity:number) {
      const duration = reduced.matches ? 0 : closing ? 350 : 450;
      const options:KeyframeAnimationOptions = {duration,easing:"cubic-bezier(.22,.68,.22,1)",fill:"both"};
      const fade = shade.animate([{opacity},{opacity:closing ? 0 : 1}],options);
      animations.push(fade);
      if (from.width && to.width && !reduced.matches && preview) {
        animations.push(box.animate([bounds(from),bounds(to)],options),
          frame.animate([bounds(from,3),bounds(to,3)],options));
      } else {
        Object.assign(frame.style,bounds(box.getBoundingClientRect(),3));
        animations.push(box.animate([{opacity},{opacity:closing ? 0 : 1}],options));
      }
      for (const control of dialog.querySelectorAll("[data-tools]")) {
        animations.push(control.animate([{opacity:closing ? 1 : 0},{opacity:closing ? 0 : 1}],
          {duration:duration*.35,delay:closing ? 0 : duration*.65,fill:"both"}));
      }
      fade.onfinish = reset;
    }
    const destination = box.getBoundingClientRect();
    run(original,destination,0);
    dismiss.current = () => {
      if (closing) return;
      const from = box.getBoundingClientRect();
      const opacity = Number(getComputedStyle(shade).opacity);
      const to = source.getBoundingClientRect();
      reset();
      closing = true;
      run(from,to,opacity);
    };
    window.addEventListener("resize",reset);
    window.addEventListener("popstate",close);
    reduced.addEventListener("change",reset);
    return () => {
      window.removeEventListener("resize",reset);
      window.removeEventListener("popstate",close);
      reduced.removeEventListener("change",reset);
      animations.forEach(a=>a.cancel());
      hidden.cancel();
      preview?.remove();
      parent.insertBefore(frame,sibling?.parentNode === parent ? sibling : null);
      frame.removeAttribute("data-travel");
      dialog.close();
      source.focus({preventScroll:true});
      document.dispatchEvent(new Event("frmt-travel-end"));
    };
  },[source,close]);

  return <dialog ref={modal} className={s.viewer} aria-label="Enlarged product photography" data-lenis-prevent=""
    onCancel={e=>{e.preventDefault(); dismiss.current();}}
    onKeyDown={e=>{
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
    <div data-shade="" className={s.shade} onClick={()=>dismiss.current()} />
    <button data-tools="" aria-label="Close" className={s.close} onClick={()=>dismiss.current()}>×</button>
    <div ref={photo} className={s.large}>
      <Photography src={src} alt={alt} sizes="(max-width:930px) 90vw, 82dvh" eager priority duration={350} />
    </div>
    <div data-tools="" className={s.steps}>
      <button aria-label="Previous image" onClick={()=>step(-1)}>←</button>
      <span role="status">{index+1} / 3</span>
      <button aria-label="Next image" onClick={()=>step(1)}>→</button>
    </div>
  </dialog>;
}
