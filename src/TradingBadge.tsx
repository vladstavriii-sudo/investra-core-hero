import { motion, useReducedMotion } from 'motion/react';
import { entranceEase } from './HeroMotion';

export function TradingBadge() {
  const reduced = useReducedMotion();
  return <div className="spots-reveal">
    <motion.div className="spots-sequence" initial={reduced ? false : { y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ y: { delay: .9, duration: .72, ease: entranceEase }, opacity: { delay: .9, duration: .18 } }}>
      <div className="spots-surface" />
      <div className="spots-bar">
        <motion.span className="spots-label" initial={reduced ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5, duration: .45, ease: entranceEase }}>Equities &amp; Options Trading</motion.span>
      </div>
    </motion.div>
  </div>;
}
