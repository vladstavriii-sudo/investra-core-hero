import { navigationHref } from './navigation';
import { MobileMenu } from './MobileMenu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { StartButton } from './StartButton';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobile,setMobile]=useState(()=>matchMedia("(max-width:767px)").matches);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const highlight = useAnimationControls();
  const highlightVisible = useRef(false);
  const reduced = useReducedMotion();
  const closeMobileMenu=useCallback(()=>{setMenuOpen(false);menuButton.current?.focus({preventScroll:true});},[]);

  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px)');
    const resetNavigation = () => { setMobile(!desktop.matches); setHovered(null); setFocused(null); setMenuOpen(false); };
    desktop.addEventListener('change', resetNavigation);
    return () => desktop.removeEventListener('change', resetNavigation);
  }, []);

  useEffect(() => {
    const nav = navigation.current;
    const target = hovered ?? focused;
    if (!nav || !target) {
      highlightVisible.current = false;
      void highlight.start({ opacity: 0, transition: { duration: reduced ? 0 : .24 } });
      return;
    }
    function positionHighlight() {
      const item = nav!.querySelector<HTMLElement>(`[data-nav-key="${target}"]`);
      if (!item || !item.offsetWidth) return;
      const position = { x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight };
      if (!highlightVisible.current) {
        highlight.set({ ...position, opacity: 0 });
        highlightVisible.current = true;
      }
      void highlight.start({ ...position, opacity: 1, transition: {
        default: reduced ? { duration: 0 } : { type: 'spring', stiffness: 330, damping: 34, mass: .85 },
        opacity: { duration: reduced ? 0 : .28, ease: 'easeOut' },
      } });
    }
    positionHighlight();
    const observer = new ResizeObserver(positionHighlight);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [hovered, focused, menuOpen, highlight, reduced]);

  useEffect(() => {
    if (!menuOpen || matchMedia('(max-width:767px)').matches) return;
    function closeOutside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);

  return (
    <>
    <motion.header ref={header} className={`site-header${menuOpen?" menu-expanded":""}`} data-node-id="127:104036"
      style={{x:'-50%'}} initial={reduced?false:{opacity:0,y:-18}}
      animate={{opacity:1,y:0,...(mobile?{height:menuOpen?"calc(100dvh - 32px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px))":60,borderRadius:30}:{})}} transition={{duration:reduced?0:.85,ease:[.22,1,.36,1]}}>
      <a className="brand" href="#hero-title" aria-label="Investra Core home" onClick={() => setMenuOpen(false)}>
        <img src={`${import.meta.env.BASE_URL}assets/icons/brand-mark-32.svg`} alt="" /><span>Investra Core</span>
      </a>
      <nav ref={navigation} id="header-navigation" className={`header-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation" onPointerLeave={() => setHovered(null)}>
        <motion.span className="nav-highlight" initial={{ opacity: 0 }} animate={highlight} aria-hidden="true" />
        {['Reviews', 'Platform', 'Features', 'Calculator'].map(label => {
          const target = label.toLowerCase();
          return <a data-nav-key={target} className="nav-item" key={target} href={navigationHref(target)} onPointerEnter={() => setHovered(target)} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocused(target); }} onBlur={() => setFocused(null)} onClick={() => {
            setHovered(null); setFocused(null); setMenuOpen(false);
            // The destination remains focusable after the mobile menu closes.
            requestAnimationFrame(() => document.getElementById(target)?.focus({ preventScroll: true }));
          }}><span>{label}</span></a>;
        })}
      </nav>
      <div className="header-actions">
        <StartButton header />
        <button ref={menuButton} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-main-menu" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
          <span className={menuOpen ? 'menu-lines is-open' : 'menu-lines'} aria-hidden="true"><span /><span /></span>
        </button>
      </div>
    <AnimatePresence>{menuOpen&&<MobileMenu key="mobile-menu" onClose={closeMobileMenu}/>}</AnimatePresence>
    </motion.header>
    </>
  );
}
