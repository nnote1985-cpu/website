'use client';

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import EnterWebsite from './EnterWebsite';
import s from './chapters.module.css';
import Chapter from './Chapter';

function Photo({ name, alt = '' }: {name: string; alt?: string}) {
  return <Image src={`/experience/${name}.webp`} alt={alt} fill unoptimized />;
}


const Vision = lazy(() => import('./AnimatedScenes').then(m => ({ default: m.Vision })));
const Details = lazy(() => import('./AnimatedScenes').then(m => ({ default: m.Details })));
const Day = lazy(() => import('./AnimatedScenes').then(m => ({ default: m.Day })));
const City = lazy(() => import('./AnimatedScenes').then(m => ({ default: m.City })));

// Keep the scroll distance and anchors in the initial HTML, including for #home.
function Scene({ id, className, children }: { id?: string; className: string; children: ReactNode }) {
  const marker = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNear(true);
    }, { rootMargin: '2400px 0px' });
    observer.observe(marker.current!);
    return () => observer.disconnect();
  }, []);
  const placeholder = (
    <Chapter id={id} key="placeholder">
      <section ref={marker} className={className} data-sequence aria-hidden="true">
        <div style={{ minHeight: '100dvh' }} />
      </section>
    </Chapter>
  );
  return near ? (
    <Suspense fallback={placeholder}>
      <Chapter id={id}>{children}</Chapter>
    </Suspense>
  ) : placeholder;
}

export default function Chapters() {
  return <div className={s.story}>
    <Scene id="vision" className={`${s.sequence} ${s.vision}`}><Vision/></Scene>
    <Scene className={s.details}><Details/></Scene>
    <Scene className={`${s.sequence} ${s.day}`}><Day/></Scene>
    <Scene className={s.sequence}><City/></Scene>
    <Chapter>
      <section className={s.scene}>
        <div className={s.exposure}><Photo name="phahol" alt="Elysium Phahol 59"/></div>
        <div className={s.words}>
          <small>06 / OUR STORY</small>
          <h2>Since <em>2001.</em></h2>
          <p>จากคอนโดมิเนียมแห่งแรกของอัสสกาญจน์ สู่ Elysium Phahol 59 บนถนนพหลโยธิน</p>
        </div>
      </section>
    </Chapter>
    <Chapter>
      <section className={s.scene}>
        <div className={s.exposure}><Photo name="garden" alt="ศาลาพักผ่อนในสวน Elysium Phahol 59"/></div>
        <div className={s.words}>
          <small>07 / THE FUTURE</small>
          <h2>Space to<br /><em>breathe.</em></h2>
          <p>ใต้ร่มไม้ที่ Elysium Phahol 59 ศาลาในสวนเป็นทั้งมุมพักส่วนตัวและที่นัดพบของเพื่อนบ้าน</p>
        </div>
      </section>
    </Chapter>
    <section className={`${s.scene} ${s.finale}`}>
      <Photo name="night" alt="กรุงเทพฯ ริมแม่น้ำยามค่ำคืน"/>
      <div className={s.words}>
        <small>ASAKAN · BANGKOK</small>
        <h2 className={s.end}>BEYOND <span>Expectation</span></h2>
        <EnterWebsite />
      </div>
    </section>
  </div>;
}
