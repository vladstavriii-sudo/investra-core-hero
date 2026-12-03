import { motion, useReducedMotion } from 'motion/react';
import { heroRevealEase, useDepthMotion } from './HeroMotion';

const positions = [
  { symbol: 'AAPL', type: 'Equity', status: 'Long · 12 shares', line: 'M0 23L12 16L22 19L33 8L44 11L57 4L68 6' },
  { symbol: 'NVDA', type: 'Equity', status: 'Long · 8 shares', line: 'M0 19L10 22L20 13L32 16L43 7L54 13L68 5' },
  { symbol: 'SPY', type: 'Option', status: 'Call · 1 contract', line: 'M0 12L12 15L22 9L34 16L45 14L56 21L68 16' },
];

export function PositionsCard() {
  const depth = useDepthMotion(24, true);
  const reduced = useReducedMotion();
  return <motion.figure className="testimonial positions-card" style={depth} aria-label="Open Positions demo">
    <motion.div className="layer-reveal" initial={reduced || window.scrollY > 1 ? false : { opacity: 0, x: -20, y: 40, scale: .985, rotate: -1.3 }} animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }} transition={{ delay: reduced ? 0 : .26, duration: reduced ? .2 : 1.2, ease: heroRevealEase }}>
      <div className="positions-heading"><h2>Open Positions</h2><span className="demo-badge">Demo</span></div>
      <ul className="positions-list">{positions.map(position => <li key={position.symbol}>
        <div><strong>{position.symbol}</strong><span>{position.type}</span></div>
        <svg viewBox="0 0 68 28" aria-hidden="true"><path d={position.line} /></svg>
        <small>{position.status}</small>
      </li>)}</ul>
    </motion.div>
  </motion.figure>;
}

export function TradingScreen() {
  return <div className="phone-screen trading-screen" aria-label="Bridge Trading demo interface">
    <div className="screen-status" aria-hidden="true"><span>9:41</span><span>● ▰</span></div>
    <div className="screen-brand"><span>Bridge Trading</span><span className="demo-badge">Demo</span></div>
    <div className="screen-market"><h2>Market Overview</h2><p>Equities &amp; Options</p></div>
    <div className="screen-module">
      <div className="screen-module-heading"><strong>Market Chart</strong><span>SPY · 1D</span></div>
      <div className="screen-quote">$548.26</div>
      <svg className="screen-market-chart" viewBox="0 0 290 100" aria-hidden="true">
        <defs><linearGradient id="screen-chart-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#C9B38C" stopOpacity=".32"/><stop offset="1" stopColor="#C9B38C" stopOpacity="0"/></linearGradient></defs>
        <path className="screen-grid" d="M0 20H290M0 50H290M0 80H290"/>
        <path fill="url(#screen-chart-fill)" d="M0 77L20 63L41 69L59 52L79 55L102 34L123 45L143 36L159 48L179 27L199 34L218 16L238 22L260 11L290 20V100H0Z"/>
        <path d="M0 77L20 63L41 69L59 52L79 55L102 34L123 45L143 36L159 48L179 27L199 34L218 16L238 22L260 11L290 20" fill="none" stroke="#E8D8BA" strokeWidth="2"/>
      </svg>
    </div>
    <div className="screen-module"><div className="screen-module-heading"><strong>Watchlist</strong><span>Demo quotes</span></div>
      <div className="screen-row"><span>AAPL</span><span>$214.32</span></div>
      <div className="screen-row"><span>NVDA</span><span>$132.45</span></div>
      <div className="screen-row"><span>SPY</span><span>$548.26</span></div>
    </div>
    <div className="screen-module"><div className="screen-module-heading"><strong>Open Positions</strong><span>Demo</span></div>
      {positions.map(position => <div className="screen-row" key={position.symbol}><span>{position.symbol}</span><span>{position.status}</span></div>)}
    </div>
  </div>;
}
