import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { heroRevealEase, useDepthMotion } from './HeroMotion';

export const testimonials = [
  { name: 'A. Mehta', image: null, quote: 'Investra Core makes portfolio research more approachable — helping me explore market trends with my goals in view.' },
  { name: 'D. Mercer', image: `${import.meta.env.BASE_URL}assets/testimonials/mercer.webp`, quote: 'A clear overview helps me organise my research, follow key market changes, and stay focused on my financial plans.' },
  { name: 'C. Bennett', image: `${import.meta.env.BASE_URL}assets/testimonials/bennett.webp`, quote: 'I look beyond daily market movements — connecting what I learn today with the financial goals I’m working…' },
  { name: 'E. Brooks', image: `${import.meta.env.BASE_URL}assets/testimonials/brooks.webp`, quote: 'Having useful insights in one place makes it easier to explore the market and understand what’s behind the headlines.' },
] as const;

export function HeroTestimonial({ initialIndex = 0, autoPlay = true }: { initialIndex?: number; autoPlay?: boolean }) {
  const depth = useDepthMotion(24,true);
  const reduced = useReducedMotion();
  const element = useRef<HTMLElement>(null);
  const visible = useInView(element,{ amount: .15 });
  const [index,setIndex] = useState(Math.max(0,Math.min(testimonials.length-1,initialIndex)));
  const [hovered,setHovered] = useState(false);
  const [focused,setFocused] = useState(false);
  const selected = testimonials[index];

  useEffect(() => {
    // Decode upcoming artwork before the first transition; no frame-size change.
    for (const entry of testimonials) if (entry.image) {
      const image = new Image(); image.src = entry.image;
      void image.decode().catch(() => {});
    }
  },[]);

  useEffect(() => {
    if (!autoPlay || reduced || !visible || hovered || focused) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const configure = () => {
      clearInterval(timer);
      if (document.visibilityState === 'visible') timer = setInterval(() => setIndex(current => (current+1)%testimonials.length),7000);
    };
    configure();
    document.addEventListener('visibilitychange',configure);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange',configure); };
  },[autoPlay,reduced,visible,hovered,focused]);

  return <motion.figure ref={element} id="reviews" tabIndex={-1} className="testimonial" style={depth} data-testimonial-index={index} aria-roledescription="carousel" aria-label="Investor perspectives" aria-live="off" onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}} onPointerLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setFocused(false);}}>
    <motion.div className="layer-reveal" initial={reduced || window.scrollY>1 ? false : {opacity:0,x:-20,y:40,scale:.985,rotate:-1.3}} animate={{opacity:1,x:0,y:0,scale:1,rotate:0}} transition={{delay:reduced?0:.26,duration:reduced?.2:1.2,ease:heroRevealEase}} aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div key={selected.name} className="testimonial-slide" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced?0:1,ease:[.25,.1,.25,1]}}>
          {selected.image ? <img className="testimonial-card-art" src={selected.image} alt="" width="1198" height="1096" decoding="async"/> : <>
            <div className="portrait"><img className="mehta" src={`${import.meta.env.BASE_URL}assets/mehta.webp`} alt="" decoding="async"/></div>
            <div className="author"><img src={`${import.meta.env.BASE_URL}assets/icons/user-20.svg`} alt=""/>A. Mehta</div>
            <img className="quote-mark" src={`${import.meta.env.BASE_URL}assets/icons/quote.svg`} alt=""/>
            <blockquote><img className="quote-inner" src={`${import.meta.env.BASE_URL}assets/icons/quote.svg`} alt=""/><p>{selected.quote}</p></blockquote>
          </>}
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <figcaption className="sr-only">{selected.name}: {selected.quote}</figcaption>
  </motion.figure>;
}
