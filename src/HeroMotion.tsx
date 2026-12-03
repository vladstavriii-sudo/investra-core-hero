import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';

type SceneValues = { x: MotionValue<number>; y: MotionValue<number>; scroll: MotionValue<number>; scale: MotionValue<number>; investorOffset: MotionValue<number> };
const SceneMotion = createContext<SceneValues | null>(null);
const maxCardDrift = 42;
const scrollDistance = 720;
function progressForScroll(value: number) {
  const t = Math.min(1, Math.max(0, value) / scrollDistance);
  return (1 - Math.cos(Math.PI * t)) / 2;
}
export const heroRevealEase = [.25, .6, .3, 1] as const;
export const entranceEase = [.22, 1, .36, 1] as const;

export function ParallaxScene({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const sceneScale = useMotionValue(1);
  const investorOffset = useMotionValue(0);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 65, damping: 24 });
  const y = useSpring(pointerY, { stiffness: 65, damping: 24 });
  const { scrollY } = useScroll();
  // Smooth only the small depth offset, independently of the page scroll.
  const scrollProgress = useTransform(scrollY, progressForScroll);
  const scroll = useSpring(scrollProgress, { stiffness: 90, damping: 26, mass: .7, restDelta: .001 });
  const reduced = useReducedMotion();
  const sceneElement = useRef<HTMLDivElement>(null);
  const geometry = useRef({ left: 0, top: 0, width: 1, height: 1 });
  const pointerAllowed = useRef(false);
  const pointerFrame = useRef(0);
  const resizeFrame = useRef(0);
  const pendingPointer = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const element = sceneElement.current;
    if (!element) return;
    const finePointer = matchMedia('(min-width: 1200px) and (hover: hover) and (pointer: fine)');
    let disposed = false;
    let initialFrame = 0;
    let restoringScroll = true;
    const resize = () => {
      const bounds = element.getBoundingClientRect();
      if (!bounds.width) return;
      // Layout coordinates do not change during browser scroll restoration.
      let documentTop = 0;
      for (let parent: HTMLElement | null = element; parent; parent = parent.offsetParent as HTMLElement | null) documentTop += parent.offsetTop;
      geometry.current = { left: bounds.left, top: documentTop, width: bounds.width, height: bounds.height };
      pointerAllowed.current = finePointer.matches;
      const scale = element.clientWidth / 1044;
      sceneScale.set(scale);
      const sceneTop = geometry.current.top;
      const restingTop = Math.max(32, (window.innerHeight - sceneTop - 343 * scale - 24) / scale);
      const initialOffset = Math.max(0, (window.innerHeight - sceneTop - 180) / scale - restingTop);
      const investorRise = window.innerWidth > 1600 ? 110 : maxCardDrift;
      const limitedOffset = Math.min(initialOffset, investorRise / scale);
      const peekTop = restingTop + initialOffset;
      investorOffset.set(limitedOffset);
      // Reserve space for the complete device, downward parallax and its shadow.
      const sceneBottom = Math.max(32 + 775 + maxCardDrift / (3 * scale), peekTop + 343 + limitedOffset);
      const hero = element.closest<HTMLElement>('.hero');
      const phoneClipEnd = ((hero?.clientHeight ?? window.innerHeight) - sceneTop) / scale - 32;
      const values = { '--phone-clip-end': `${Math.max(0,phoneClipEnd)}px`, '--phone-fade-height': `${150 / scale}px`, '--scene-scale': String(scale), '--testimonial-peek-top': `${peekTop}px`, '--scene-height': `${(sceneBottom + 90) * scale}px` };
      for (const [name, value] of Object.entries(values)) if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
    };
    const scheduleResize = () => {
      if (resizeFrame.current) return;
      resizeFrame.current = requestAnimationFrame(() => { resizeFrame.current = 0; resize(); });
    };
    const syncRestoredScroll = () => {
      const position = window.scrollY;
      scrollY.jump(position);
      scroll.jump(progressForScroll(position));
    };
    resize();
    syncRestoredScroll();
    // Browsers may restore scroll after pageshow. Until the first real input,
    // adopt that position directly instead of animating from the top of page.
    const finishRestoration = () => { restoringScroll = false; };
    const syncBeforeInteraction = () => { if (restoringScroll) syncRestoredScroll(); };
    const onPageShow = () => { restoringScroll = true; syncRestoredScroll(); };
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('scroll', syncBeforeInteraction, { passive: true });
    window.addEventListener('wheel', finishRestoration, { passive: true, capture: true });
    window.addEventListener('touchstart', finishRestoration, { passive: true, capture: true });
    window.addEventListener('pointerdown', finishRestoration, true);
    window.addEventListener('keydown', finishRestoration, true);
    const observer = new ResizeObserver(scheduleResize);
    observer.observe(element);
    window.addEventListener('resize', scheduleResize);
    finePointer.addEventListener('change', scheduleResize);
    void document.fonts.ready.then(() => {
      if (disposed) return;
      initialFrame = requestAnimationFrame(() => {
        if (disposed) return;
        resize();
        syncRestoredScroll();
        setReady(true);
      });
    });
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('scroll', syncBeforeInteraction);
      window.removeEventListener('wheel', finishRestoration, true);
      window.removeEventListener('touchstart', finishRestoration, true);
      window.removeEventListener('pointerdown', finishRestoration, true);
      window.removeEventListener('keydown', finishRestoration, true);
      cancelAnimationFrame(initialFrame);
      finePointer.removeEventListener('change', scheduleResize);
      cancelAnimationFrame(resizeFrame.current);
      cancelAnimationFrame(pointerFrame.current);
      resizeFrame.current = 0;
      pointerFrame.current = 0;
    };
  }, [sceneScale, investorOffset, scroll, scrollY]);

  return <SceneMotion.Provider value={{ x, y, scroll, scale: sceneScale, investorOffset }}>
    <div ref={sceneElement} className="showcase-space" data-scene-ready={ready} onPointerMove={event => {
      if (reduced || event.pointerType !== 'mouse' || !pointerAllowed.current) {
        pointerX.set(0); pointerY.set(0); return;
      }
      const bounds = geometry.current;
      pendingPointer.current = { x: ((event.clientX - bounds.left) / bounds.width - .5) * 2, y: ((event.clientY + window.scrollY - bounds.top) / bounds.height - .5) * 2 };
      if (!pointerFrame.current) pointerFrame.current = requestAnimationFrame(() => {
        pointerFrame.current = 0;
        pointerX.set(pendingPointer.current.x);
        pointerY.set(pendingPointer.current.y);
      });
    }} onPointerLeave={() => { cancelAnimationFrame(pointerFrame.current); pointerFrame.current = 0; pointerX.set(0); pointerY.set(0); }}>
      <div className="showcase">{ready ? children : null}</div>
    </div>
  </SceneMotion.Provider>;
}

export function useDepthMotion(depth: number, riseOnScroll = false, scrollDirection: 1 | -1 = 1) {
  const scene = useContext(SceneMotion);
  const reduced = useReducedMotion();
  const x = useTransform(() => !scene || reduced ? 0 : scene.x.get() * depth * .45);
  const y = useTransform(() => !scene || reduced || window.innerWidth < 768 ? 0 : scene.y.get() * depth * .45 + (riseOnScroll ? -scene.investorOffset.get() * scene.scroll.get() : scene.scroll.get() * maxCardDrift / scene.scale.get() * depth / 24 * scrollDirection));
  const rotate = useTransform(() => !scene || reduced ? 0 : scene.x.get() * depth * .012);
  return { x, y, rotate };
}
