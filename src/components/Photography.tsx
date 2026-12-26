"use client";

import styles from "./Photography.module.css";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

type Slide = { index: number; direction: number; phase: "drag" | "commit" | "reset" | "tap" };

export function useSwipe(index: number, select: (next: number) => void) {
  const [slide, setSlide] = useState<Slide>();
  const gesture = useRef<{ id:number; x:number; y:number; time:number; width:number; direction:number } | null>(null);
  const moved = useRef(false);
  function finish(event: PointerEvent, cancelled = false) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    gesture.current = null;
    if (!g.direction) return;
    const distance = (g.x - event.clientX) * g.direction;
    const commit = !cancelled && (distance > g.width * .24 ||
      (distance > 18 && distance / Math.max(1,event.timeStamp-g.time) > .45));
    const next = (index + g.direction + 3) % 3;
    setSlide({index:next,direction:g.direction,phase:commit ? "commit" : "reset"});
    if (commit) select(next);
  }
  return {
    slide, tap(next:number) {
      if (matchMedia("(max-width:930px)").matches) {
        setSlide({index:next,direction:(index+1)%3 === next ? 1 : -1,phase:"tap"});
      }
      select(next);
    }, clear: () => setSlide(undefined),
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        moved.current = false;
        if (!e.isPrimary || e.pointerType === "mouse" || e.clientX < 22 || innerWidth-e.clientX < 22) return;
        gesture.current = {id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,width:e.currentTarget.clientWidth,direction:0};
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const g = gesture.current;
        if (!g || e.pointerId !== g.id) return;
        const dx = g.x-e.clientX;
        if (!g.direction) {
          const dy = Math.abs(g.y-e.clientY);
          if (Math.max(Math.abs(dx),dy)<8) return;
          if (Math.abs(dx)<dy*1.25) { gesture.current = null; return; }
          moved.current = true;
          g.direction = Math.sign(dx);
          e.currentTarget.setPointerCapture(e.pointerId);
          setSlide({index:(index+g.direction+3)%3,direction:g.direction,phase:"drag"});
        }
        const amount = Math.max(0,Math.min(1,dx*g.direction/g.width));
        e.currentTarget.style.setProperty("--drag",String(amount));
      },
      onPointerUp: (e: PointerEvent) => finish(e),
      onPointerCancel: (e: PointerEvent) => finish(e,true),
      // Touch initially captures the child image. Its release bubbles when
      // horizontal intent transfers capture to the button or link.
      onLostPointerCapture(e: PointerEvent) {
        if (e.target === e.currentTarget) finish(e,true);
      },
      onClickCapture(e: MouseEvent) {
        if (e.detail && moved.current) { e.preventDefault(); e.stopPropagation(); }
      },
    },
  };
}

type Props = {
  src:string; alt:string; sizes:string; eager?:boolean; priority?:boolean;
  duration?:number; fallback?:string; slide?:Slide; clear?:()=>void;
  hoverSrc?:string;
};

// Key by URL so promotion keeps the decoded DOM node. Only a pending
// replacement needs a second layer. Superseded loads unmount with their key.
export function Photography({src,alt,sizes,eager,priority,duration=300,fallback,slide,clear,hoverSrc}:Props) {
  const [base,setBase] = useState(src);
  const [failed,setFailed] = useState("");
  const next = failed === src && fallback ? fallback : src;
  const [ready,setReady] = useState("");
  if (ready && ready !== next) setReady("");
  const outgoing = useRef<HTMLImageElement>(null);
  const layer = useRef<HTMLImageElement>(null);
  const done = useRef(clear);
  useLayoutEffect(() => { done.current = clear; });
  const direction = slide?.direction;
  const phase = slide?.phase;
  useLayoutEffect(() => {
    const image = layer.current;
    if (phase && (next === base || (phase === "reset" && ready !== next))) { done.current?.(); return; }
    if (!image || ready !== next || phase === "drag") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = phase === "reset";
    const end = reset ? {transform:`translateX(${direction! * 100}%)`} : {opacity:1,transform:"none"};
    const animation = image.animate([end], {
      duration:reduced.matches ? 0 : duration, easing:"cubic-bezier(.22,.68,.22,1)",fill:"forwards",
    });
    const previous = direction && !reduced.matches ? outgoing.current?.animate([
      {transform:reset ? "none" : `translateX(${-direction*100}%)`},
    ],{duration,easing:"cubic-bezier(.22,.68,.22,1)",fill:"forwards"}) : undefined;
    const finish = () => { animation.finish(); previous?.finish(); };
    reduced.addEventListener("change",finish);
    animation.onfinish = () => {
      if (!reset) setBase(next);
      setReady("");
      done.current?.();
    };
    return () => {
      reduced.removeEventListener("change",finish);
      animation.onfinish = null;
      animation.cancel();
      previous?.cancel();
    };
  },[ready,next,duration,phase,direction,base]);

  const drag = phase === "tap" ? "0" : "var(--drag,0)";
  const moving = direction && ready === next && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  return <>{[base,...(next === base ? [] : [next])].map((path,i) =>
    <Image key={path} ref={i ? layer : outgoing} src={path} sizes={sizes} fill draggable={false}
      loading={eager || i ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      alt={i ? "" : alt} aria-hidden={i ? true : undefined}
      style={i ? {
        opacity:moving ? 1 : 0,
        transform:direction ? `translateX(calc(${direction*100}% * (1 - ${drag})))` : "none",
      } : moving ? {transform:`translateX(calc(${-direction*100}% * ${drag}))`} : undefined}
      onLoad={i ? e => { if (layer.current === e.currentTarget) setReady(path); } : undefined}
      onError={() => {setFailed(path); if (i) done.current?.();}} />)}
    {hoverSrc && <HoverLayer src={hoverSrc} sizes={sizes} />}
  </>;
}

function HoverLayer({src,sizes}: {src:string;sizes:string}) {
  return <Image key={src} src={src} sizes={sizes} fill loading="eager" alt="" draggable={false}
    className={styles.overlay} onLoad={event=>{event.currentTarget.dataset.ready="";}} />;
}

export function usePhotoHover() {
  const [hover,setHover] = useState(false);
  const [mounted,mount] = useState(false);
  function enter(event: PointerEvent) {
    if (event.pointerType === "mouse" && matchMedia("(hover:hover) and (pointer:fine)").matches &&
        !document.querySelector("[data-travel]")) { mount(true); setHover(true); }
  }
  return {mounted, events:{
    "data-hover":hover,
    onPointerEnter:enter,
    onPointerLeave:(event:PointerEvent<HTMLElement>)=> {
      setHover(false);
      if (!event.currentTarget.querySelector("img[data-ready]") || matchMedia("(prefers-reduced-motion: reduce)").matches) mount(false);
    },
    onTransitionEnd:(event: React.TransitionEvent) => {
      if (!hover && event.propertyName === "opacity" && event.target instanceof HTMLImageElement) mount(false);
    },
  }};
}

export function FeaturedPhoto({src,secondary,alt,sizes}: Pick<Props,"src"|"alt"|"sizes"> & {secondary:string}) {
  const {mounted,events} = usePhotoHover();
  return <span {...events} style={{position:"absolute",inset:0,overflow:"hidden"}}>
    <Photography src={src} alt={alt} sizes={sizes} hoverSrc={mounted ? secondary : undefined}/>
  </span>;
}
