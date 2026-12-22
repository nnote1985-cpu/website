'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './experience.module.css';

// One controller for the whole story. Scroll inside a chapter remains continuous.
export function ChapterSnap() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    let frame = 0;
    let lastY = window.scrollY;
    let expectedY = lastY;
    let forward = true;
    let touching = false;
    let wheelDeadline = 0;

    function cancel() {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function settle() {
      if (reduced.matches || touching || document.hidden || document.querySelector('dialog[open]')) return;
      for (const marker of document.querySelectorAll<HTMLElement>(`.${s.overlap}`)) {
        const { top, height } = marker.getBoundingClientRect();
        if (top <= 1 || top >= height - 1) continue;

        // At an even split, follow the last direction of travel.
        const next = Math.abs(top - height / 2) <= 0.5 ? forward : top < height / 2;
        const distance = next ? top : top - height;
        const start = window.scrollY;
        const started = performance.now();
        const duration = 530 + 840 * Math.abs(distance) / height;

        function animate(now: number) {
          const t = Math.min(1, Math.max(0, (now - started) / duration));
          // Quintic easing starts and ends with zero velocity and acceleration.
          const eased = t * t * t * (10 + t * (6 * t - 15));
          expectedY = start + distance * eased;
          window.scrollTo({ top: expectedY, behavior: 'instant' });
          frame = t < 1 ? requestAnimationFrame(animate) : 0;
        }

        frame = requestAnimationFrame(animate);
        break;
      }
    }

    function schedule() {
      const y = window.scrollY;
      // A navigation, scrollbar drag or other scroll can interrupt our animation.
      if (frame && Math.abs(y - expectedY) > 1) cancel();
      if (y !== lastY) forward = y > lastY;
      lastY = y;
      if (frame || touching || reduced.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, Math.max(420, wheelDeadline - performance.now()));
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || !event.deltaY || document.querySelector('dialog[open]')) return;
      cancel();
      // Allow pauses between individual mouse notches and small trackpad steps.
      const smallStep = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? Math.abs(event.deltaY) <= 3
        : event.deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(event.deltaY) <= 120;
      wheelDeadline = performance.now() + (smallStep ? 850 : 540);
      schedule();
    }

    function touchStart() {
      touching = true;
      cancel();
    }

    function touchEnd(event: TouchEvent) {
      touching = event.touches.length > 0;
      schedule();
    }

    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    window.addEventListener('scroll', schedule, options);
    window.addEventListener('wheel', wheel, options);
    window.addEventListener('touchstart', touchStart, options);
    window.addEventListener('touchend', touchEnd, options);
    window.addEventListener('touchcancel', touchEnd, options);
    for (const input of ['pointerdown', 'keydown', 'resize']) {
      window.addEventListener(input, cancel, options);
    }
    reduced.addEventListener('change', cancel, options);
    return () => {
      controller.abort();
      cancel();
    };
  }, []);

  return null;
}

// The wrapper stays in normal flow, so anchors always target the chapter's start.
export default function Chapter({ children, id }: { children: ReactNode; id?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const overlap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = wrapper.current!;
    const marker = overlap.current!;
    const section = element.firstElementChild!;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;
    let previous = 0;

    function paint() {
      frame = 0;
      // The marker starts exactly where the next chapter enters, after the hold.
      // A fast jump to #home may replace the placeholder before this frame.
      if (!marker.isConnected) return;
      const rect = marker.getBoundingClientRect();
      const progress = motion.matches && rect.height > 0
        ? Math.min(1, Math.max(0, 1 - rect.top / rect.height))
        : 0;
      if (progress === previous) return;
      previous = progress;
      element.toggleAttribute('data-covered', progress > 0);
      element.style.setProperty('--cover', String(progress));
      const fade = Math.min(1, progress / 0.36);
      element.style.setProperty('--outgoing', String(1 - fade * fade * (3 - 2 * fade)));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? section.getBoundingClientRect().height;
      element.style.setProperty('--chapter-height', `${height}px`);
      schedule();
    });
    observer.observe(section, { box: 'border-box' });
    const visibility = new IntersectionObserver(([entry]) => {
      if (!element.isConnected) return;
      if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    }, { rootMargin: '100% 0px' });
    visibility.observe(element);
    motion.addEventListener('change', schedule);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <div ref={wrapper} id={id} className={s.layer}>
      {children}
      <div ref={overlap} className={s.overlap} aria-hidden="true" />
    </div>
  );
}
