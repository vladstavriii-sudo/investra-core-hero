import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { entranceEase } from './HeroMotion';

export function SpotsRemaining() {
  const reduced = useReducedMotion();
  const count = useRef<HTMLSpanElement>(null);
  const [compactWidth, setCompactWidth] = useState(80);

  useLayoutEffect(() => {
    // Keep the compact surface wide enough for the badge plus two equal insets.
    const badge = count.current;
    if (!badge) return;
    const measure = () => {
      if (badge.isConnected && badge.offsetWidth > 0) setCompactWidth(badge.offsetWidth + 20);
    };
    measure();
    // Styles and font metrics can settle after the first React layout pass.
    const observer = new ResizeObserver(measure);
    observer.observe(badge);
    return () => observer.disconnect();
  }, [compactWidth]);
  return <div className="spots-reveal">
    <motion.div className="spots-sequence" initial={reduced ? false : { y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ y: { delay: .9, duration: .72, ease: entranceEase }, opacity: { delay: .9, duration: .18 } }}>
      <div key={compactWidth} className="spots-surface" style={{ '--spots-compact-size': `${compactWidth}px` } as CSSProperties}>
        <motion.span ref={count} className="spots-count" initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.29, duration: .4, ease: entranceEase }}>206</motion.span>
      </div>
      <div className="spots-bar">
        <motion.span className="spots-label" initial={reduced ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5, duration: .45, ease: entranceEase }}>Spots Remaining</motion.span>
      </div>
    </motion.div>
  </div>;
}
