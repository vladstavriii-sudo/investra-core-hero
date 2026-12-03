import { useEffect } from 'react';
import type { ReactNode } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const desktop = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let instance: Lenis | undefined;

    function configure() {
      instance?.destroy();
      instance = undefined;
      if (!desktop.matches || reduced.matches || document.visibilityState !== 'visible') return;
      instance = new Lenis({
        autoRaf: true, lerp: .14, smoothWheel: true, syncTouch: false,
        anchors: { offset: -28 }, prevent: node => node.hasAttribute('data-lenis-prevent'),
      });
    }

    configure();
    document.addEventListener('visibilitychange', configure);
    desktop.addEventListener('change', configure);
    reduced.addEventListener('change', configure);
    return () => {
      document.removeEventListener('visibilitychange', configure);
      desktop.removeEventListener('change', configure);
      reduced.removeEventListener('change', configure);
      instance?.destroy();
    };
  }, []);
  return <>{children}</>;
}
