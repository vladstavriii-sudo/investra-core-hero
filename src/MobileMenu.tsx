import { navigationHref } from './navigation';
import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { StartButton } from './StartButton';

function MenuArrow(){return <span className="mobile-menu-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></span>;}
export function MobileMenu({onClose}:{onClose:()=>void}){
 const panel=useRef<HTMLDivElement>(null);const reduced=useReducedMotion();
 useEffect(()=>{
  const bodyOverflow=document.body.style.overflow,rootOverflow=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';
  panel.current?.querySelector<HTMLAnchorElement>('a[href]')?.focus({preventScroll:true});
  const key=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();onClose();return;}
   if(event.key!=='Tab')return;
   const buttons=panel.current?.closest('header')?.querySelectorAll<HTMLElement>('a[href],button');if(!buttons?.length)return;
   const first=buttons[0],last=buttons[buttons.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',key);
  return()=>{document.body.style.overflow=bodyOverflow;document.documentElement.style.overflow=rootOverflow;document.removeEventListener('keydown',key);};
 },[onClose]);
 return <motion.div ref={panel} id="mobile-main-menu" className="header-menu-content" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced?0:.22,delay:reduced?0:.12}}>
   <div className="mobile-menu-groups"><nav aria-label="Mobile navigation"><p>Navigation</p>{[['Platform','#platform'],['Features','#features'],['Reviews','#reviews'],['Calculator','#calculator']].map(([label,href])=><a href={navigationHref(href.slice(1))} key={href} onClick={onClose}><span>{label}</span><MenuArrow/></a>)}</nav><nav aria-label="Mobile company"><p>Company</p><a href={navigationHref("how-it-works")} onClick={onClose}><span>How It Works</span><MenuArrow/></a><span className="mobile-menu-policy">Terms And Condition</span><span className="mobile-menu-policy">Privacy Policy</span></nav></div>
   <div className="mobile-menu-bottom"><StartButton/><p>© 2026 Investra Core. All rights reserved.</p></div>
 </motion.div>;
}
