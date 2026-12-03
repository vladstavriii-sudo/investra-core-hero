import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { HeroSection } from './HeroSection';
import { SmoothScroll } from './SmoothScroll';
import './styles.css';
import './header.css';
import './hero-motion.css';
import './button-motion.css';
import './responsive.css';
import './performance.css';
import './hero-chart.css';
import './icons.css';
import './mobile.css';
import './bridge-trading.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <SmoothScroll><main><HeroSection /></main></SmoothScroll>
    </MotionConfig>
  </React.StrictMode>,
);
