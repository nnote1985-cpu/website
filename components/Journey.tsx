'use client';
import { useEffect, useRef, useState } from 'react';

import { useHomeMotion } from './home/HomeMotion';
import styles from './Journey.module.css';

const chapters = [
  { id: 'projects',  n: '01', label: 'โครงการ' },
  { id: 'services',  n: '02', label: 'บริการ' },
  { id: 'finance',   n: '03', label: 'สินเชื่อ' },
  { id: 'contact',   n: '04', label: 'ติดต่อ' },
];

export default function Journey() {
  const ready = useHomeMotion();
  const svg        = useRef<SVGSVGElement>(null);
  const guidePath  = useRef<SVGPathElement>(null);
  const inkPath    = useRef<SVGPathElement>(null);
  const flare      = useRef<SVGGElement>(null);
  const [active, setActive]   = useState('projects');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const main = svg.current?.closest('main');
    const track = main?.closest<HTMLElement>('[data-journey-track]');
    const search = main?.querySelector<HTMLElement>('#projects [data-journey-end]');
    if (!main || !search || !track) return;
    let frame = 0, length = 0, startY = 0, turnY = 0, verticalLength = 0;
    let pinStart = 0, pinHeight = 0, sweep = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const anchors = Array.from(main.querySelectorAll<HTMLElement>(':scope > [id]'));
    let previousMargin = '';
    let beamActive = false;

    const geometry = () => {
      const box   = main.getBoundingClientRect();
      const width = main.clientWidth;
      const narrowGutter = width < 1360;
      let x = narrowGutter ? 10 : Math.min(42, width * 0.025);

      const heroEl = main.querySelector('.gallery-hero') as HTMLElement | null;
      const heroH  = heroEl ? heroEl.offsetHeight : 0;

      startY = heroH - 70;
      const heading = heroEl?.querySelector<HTMLElement>('.gallery-heading');
      const wordmark = heading?.querySelector<HTMLElement>('h1');
      if (width < 768 && heroEl && heading && wordmark) {
        // Measure the final mobile wordmark layout, independent of the current
        // sticky scroll position and the animated 28px → 20px bottom offset.
        const animatedBottom = parseFloat(getComputedStyle(heroEl).getPropertyValue('--wordmark-bottom')) || 28;
        const finalBottom = parseFloat(getComputedStyle(heading).bottom) - animatedBottom + 20;
        const spaceBelowWordmark = heading.offsetHeight - wordmark.offsetTop - wordmark.offsetHeight;
        const heroTop = heroEl.getBoundingClientRect().top - box.top;
        startY = heroTop + heroH - finalBottom - spaceBelowWordmark * .78 + 12;
        x = heading.offsetLeft - 24 + (wordmark.offsetLeft + 12) * .78;
      }
      // Meet the actual bottom border even when the search controls wrap.
      const rect = search.getBoundingClientRect();
      const y = rect.bottom - box.top - parseFloat(getComputedStyle(search).borderBottomWidth) / 2;
      const seam = rect.top - box.top;
      const radius = Math.min(width < 768 ? 20 : 36, rect.height / 3);
      turnY = y - radius;
      // Keep the divider in view while native scroll advances the pen.
      pinHeight = Math.max(0, Math.min(innerHeight * .5, innerHeight * .86 - rect.height));
      pinStart = seam - pinHeight;
      sweep = Math.min(width * .45, innerHeight * .8);
      const hold = turnY - seam + sweep;
      track.style.setProperty('--journey-hold', reduced.matches ? '0px' : `${hold}px`);
      main.style.position = reduced.matches ? '' : 'sticky';
      main.style.top = reduced.matches ? '' : `${-pinStart}px`;
      x = Math.max(4, x);
      let d = `M ${x} ${startY}`;
      const from = Math.max(startY, seam - 55);
      const span = Math.min(seam + 72, turnY) - from;
      if (span >= 32) {
        const bend = narrowGutter ? Math.min(14, x + 4) : x + 24;
        d += ` V ${from} C ${x} ${from + span * .22}, ${bend} ${from + span * .23}, ${bend} ${from + span * .46} C ${bend} ${from + span * .72}, ${x} ${from + span * .76}, ${x} ${from + span}`;
      }
      d += ` V ${turnY}`;
      inkPath.current?.setAttribute('d', d);
      verticalLength = inkPath.current?.getTotalLength() || 0;
      d += ` A ${radius} ${radius} 0 0 0 ${x + radius} ${y} H ${width - 4}`;
      guidePath.current?.setAttribute('d', d);
      inkPath.current?.setAttribute('d', d);
      length = inkPath.current?.getTotalLength() || 0;
      inkPath.current?.setAttribute('stroke-dasharray', String(length));
      update();
    };

    const update = () => {
      frame = 0;
      const first = document.getElementById('projects');
      setVisible(Boolean(first && first.getBoundingClientRect().top < innerHeight * 0.5));
      const found = [...chapters].reverse().find(
        c => (document.getElementById(c.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.48,
      );
      if (found) setActive(found.id);
      if (inkPath.current && length) {
        // The track keeps moving even while the main content is pinned.
        const readingY = pinHeight - track.getBoundingClientRect().top;
        // Direct links must also traverse the unconsumed part of the sticky range.
        const remaining = turnY + sweep - Math.max(readingY, pinStart + pinHeight);
        const margin = reduced.matches || remaining <= 0 ? '' : `-${remaining}px`;
        if (margin !== previousMargin) {
          for (const anchor of anchors) anchor.style.scrollMarginTop = margin;
          previousMargin = margin;
        }
        const progress = Math.max(0, Math.min(1, (readingY - turnY) / sweep));
        const vertical = Math.max(0, Math.min(1, (readingY - startY) / (turnY - startY)));
        const drawn = reduced.matches ? length
          : verticalLength * vertical + (length - verticalLength) * progress;
        const inView = !reduced.matches && drawn > 0 && search.getBoundingClientRect().bottom >= -16;
        if (beamActive !== inView) {
          if (inView) svg.current?.unpauseAnimations();
          else svg.current?.pauseAnimations();
          beamActive = inView;
        }
        inkPath.current.style.strokeDashoffset = String(length - drawn);
        const pt = inkPath.current.getPointAtLength(drawn);
        const position = `translate(${pt.x} ${pt.y})`;
        flare.current?.setAttribute('transform', position);
        flare.current?.setAttribute('data-phase', drawn <= 0 ? 'hidden' : drawn >= length ? 'end' : 'active');
      }
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const ro = new ResizeObserver(geometry);
    ro.observe(main);
    const heading = main.querySelector('.gallery-heading');
    if (heading) ro.observe(heading);
    ro.observe(search);
    reduced.addEventListener('change', geometry);
    svg.current?.pauseAnimations();
    geometry();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', geometry);
    return () => {
      ro.disconnect();
      reduced.removeEventListener('change', geometry);
      track.style.removeProperty('--journey-hold');
      main.style.removeProperty('position');
      main.style.removeProperty('top');
      for (const anchor of anchors) anchor.style.removeProperty('scroll-margin-top');
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', geometry);
    };
  }, [ready]);

  return (
    <>
      <svg ref={svg} className={`journey-thread ${styles.thread}`} aria-hidden="true">
        <defs>
          <linearGradient id="journey-beam" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="125" y2="125" spreadMethod="repeat">
            <stop stopColor="#c62828" />
            <stop offset=".39" stopColor="#c62828" />
            <stop offset=".47" stopColor="#ff4848" />
            <stop offset=".5" stopColor="#fff4ef" />
            <stop offset=".53" stopColor="#ff4848" />
            <stop offset=".61" stopColor="#c62828" />
            <stop offset="1" stopColor="#c62828" />
            <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="125 125" dur="1.7s" repeatCount="indefinite" />
          </linearGradient>
        </defs>
        <path ref={guidePath} fill="none" stroke="#c62828" opacity=".16" />
        <g stroke="#c62828" strokeWidth="2.5">
          <path id="journey-ink" ref={inkPath} fill="none" />
        </g>
        <use href="#journey-ink" stroke="url(#journey-beam)" strokeWidth="1.5" />
        <g ref={flare} className={styles.flare}>
          <circle r="2.7" fill="#c62828" />
          <circle r="1.1" fill="white" />
        </g>
      </svg>
      <nav className={`chapter-dock${visible ? ' is-visible' : ''}`} aria-label="หมวดหมู่หน้าแรก">
        {chapters.map(c => (
          <a
            key={c.id}
            href={`#${c.id}`}
            aria-current={active === c.id ? 'location' : undefined}
          >
            <span>{c.n}</span>
            <strong>{c.label}</strong>
          </a>
        ))}
      </nav>
    </>
  );
}
