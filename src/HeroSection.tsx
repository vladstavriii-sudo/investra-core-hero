import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Header } from './Header';
import { entranceEase, heroRevealEase, ParallaxScene, useDepthMotion } from './HeroMotion';
import { StartButton } from './StartButton';
import { SpotsRemaining } from './SpotsRemaining';
import { ResearchChart } from './HeroResearchChart';
import { ExpertOrb } from './ExpertOrb';
import { HeroTestimonial } from './HeroTestimonial';

const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;
export function HeroSection() {
  const heroRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    const element=heroRef.current;if(!element)return;
    let inView=true;
    const sync=()=>element.classList.toggle('ambient-paused',!inView||document.visibilityState!=='visible');
    const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();});
    observer.observe(element);document.addEventListener('visibilitychange',sync);sync();
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);};
  },[]);
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const copyTarget = useTransform(scrollY, value => {
    const t = Math.min(1, Math.max(0, value) / 720);
    return reducedMotion ? 0 : -14 * (1 - Math.cos(Math.PI * t)) / 2;
  });
  const copyY = useSpring(copyTarget, { stiffness: 90, damping: 26, mass: .7, restDelta: .001 });
  return (
    <section ref={heroRef} className="hero" aria-labelledby="hero-title" data-node-id="127:103450">
      <img className="hero-background" src={asset('hero-bg.svg')} alt="" fetchPriority="high" />
      <div className="hero-phone-glow" aria-hidden="true" />
      <Header />
      <SpotsRemaining />
      <motion.div className="hero-copy" style={{ y: copyY }}>
        <motion.h1 id="hero-title" aria-label="Achieve Consistent Growth With Market Insights" initial={reducedMotion ? false : { opacity: 0, y: '-20%' }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12, duration: 1.65, ease: entranceEase }}>
          <span className="hero-title-desktop"><span className="headline-line">Achieve Consistent Growth</span></span>
          <span className="hero-title-desktop"><span className="headline-second">With Market <span className="pie-badge"><img src={asset('icons/pie-chart.svg')} alt="" /></span> <span className="accent">Insights</span></span></span>
          <span className="hero-title-mobile" aria-hidden="true"><span>Achieve Consistent</span><span>Growth With</span><span className="mobile-market-line">Market <span className="pie-badge"><img src={asset('icons/pie-chart.svg')} alt=""/></span> <span className="accent">Insights</span></span></span>
        </motion.h1>
        <motion.p initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .2, duration: 1.45, ease: entranceEase }}>Access clear market data and simple tools to make<br /> confident investment decisions</motion.p>
        <motion.div className="hero-actions" initial={reducedMotion ? false : { opacity: 0, y: '20%' }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .24, duration: 1.65, ease: entranceEase }}>
          <motion.button className="cta cta-expert" type="button" whileTap={{ scale: .97 }}><ExpertOrb/><span>Talk To An Expert</span></motion.button>
          <StartButton />
        </motion.div>
      </motion.div>
      <ParallaxScene>
        <PhonePreview />
        <HeroTestimonial /><ResearchChart />
      </ParallaxScene>
      <button className="cta cta-expert hero-mobile-expert" type="button"><span>Talk To An Expert</span><ExpertOrb/></button>
    </section>
  );
}

function PhonePreview() {
  const depth = useDepthMotion(12, false, -1);
  const reduced = useReducedMotion();
  return <motion.div id="platform" tabIndex={-1} className="phone" style={depth}>
    <motion.div className="layer-reveal" initial={reduced || window.scrollY > 1 ? false : { opacity: 0, y: 52, scale: .98, rotateX: 3 }} animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }} transition={{ delay: reduced ? 0 : .22, duration: reduced ? .2 : 1.3, ease: heroRevealEase }}>
      <img className="phone-frame" src={asset('phone.webp')} alt="" decoding="async" />
      <img className="phone-screen" src={asset('phone-screen.webp')} alt="Investra Core mobile preview showing Canadian GDP growth, interest rates and inflation indicators" decoding="async" />
    </motion.div>
  </motion.div>;
}
