'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HomeMotion } from '@/components/home/HomeMotion';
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

// Render all corporate text and links on the server. Delay only offscreen effects.
export function HomeMotionGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    const home = document.getElementById('home')!;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true);
    }, { rootMargin: '2400px 0px' });
    observer.observe(home);
    function prepare(event: Event) {
      if (event.target instanceof Element && event.target.closest('a[href="#home"]')) setReady(true);
    }
    function checkHash() {
      if (location.hash && !['#story', '#vision'].includes(location.hash)) setReady(true);
    }
    checkHash();
    document.addEventListener('click', prepare, true);
    window.addEventListener('hashchange', checkHash);
    return () => {
      observer.disconnect();
      document.removeEventListener('click', prepare, true);
      window.removeEventListener('hashchange', checkHash);
    };
  }, [ready]);
  return <HomeMotion.Provider value={ready}>{children}</HomeMotion.Provider>;
}
