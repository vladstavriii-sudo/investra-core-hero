import { useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';

export function StartButton({ onClick, header = false }: { onClick?: (event: MouseEvent<HTMLButtonElement>) => void; header?: boolean }) {
  const plane = useAnimationControls();
  const reduced = useReducedMotion();
  const busy = useRef(false);
  const mounted = useRef(false);
  const source = header ? 'header-start' : 'start';

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; plane.stop(); };
  }, [plane]);

  async function fly() {
    if (reduced || !mounted.current) return;
    // Ignore extra entries until this pass has returned to the center.
    if (busy.current) return;
    busy.current = true;
    await plane.start({ x: 42, opacity: 0, transition: { duration: .24, ease: [.45, 0, 1, .6] } });
    if (!mounted.current) return;
    plane.set({ x: -42, opacity: 0 });
    await plane.start({ x: 0, opacity: 1, transition: { duration: .36, ease: [.16, 1, .3, 1] } });
    if (!mounted.current) return;
    busy.current = false;
  }

  return <motion.button className={`cta cta-start flight-button${header ? ' header-cta' : ''}`} type="button" aria-label="Get Started" onClick={onClick}
    onPointerEnter={event => { if (event.pointerType === 'mouse') void fly(); }}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) void fly(); }}
    whileTap={{ scale: reduced ? 1 : .97 }}>
    <span className="flight-disc" aria-hidden="true">
      <img className="flight-disc-base" src={`${import.meta.env.BASE_URL}assets/${source}-disc.svg`} alt="" />
      <motion.img className="flight-plane" src={`${import.meta.env.BASE_URL}assets/${source}-plane.svg`} alt="" initial={{ x: 0, opacity: 1 }} animate={plane} />
    </span>
    <span className="cta-label">Get Started</span>
  </motion.button>;
}
