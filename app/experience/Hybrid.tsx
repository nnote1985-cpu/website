'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './experience.module.css';

export default function Hybrid({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = container.current!;
    const home = root.querySelector<HTMLElement>('#home')!;
    function syncNavigation() {
      root.toggleAttribute('data-home', home.getBoundingClientRect().top <= 1);
    }
    // The server-rendered home can arrive after the browser resolves the fragment.
    const initialFrame = requestAnimationFrame(() => {
      if (location.hash === '#home' && window.scrollY === 0) {
        home.scrollIntoView({ behavior: 'instant' });
        syncNavigation();
      }
    });
    syncNavigation();
    const observer = new ResizeObserver(syncNavigation);
    observer.observe(root);
    window.addEventListener('scroll', syncNavigation, { passive: true });
    return () => {
      cancelAnimationFrame(initialFrame);
      observer.disconnect();
      window.removeEventListener('scroll', syncNavigation);
    };
  }, []);

  return <div ref={container} className={s.hybrid}>{children}</div>;
}
