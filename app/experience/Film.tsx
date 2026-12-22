'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp } from 'lucide-react';
import s from './experience.module.css';
import EnterWebsite from './EnterWebsite';
import Chapter from './Chapter';
import { createImageSequence, portraitQuery } from './imageSequence';

const scenes = [
  ['Life,', 'by ', 'Design.', 'เพราะชีวิตที่ดี เริ่มต้นจากความตั้งใจในการออกแบบ'],
  ['What makes', 'a place ', 'home?', 'อะไรทำให้พื้นที่หนึ่งกลายเป็นบ้าน'],
  ['Closer to', '', 'each other.', 'เมื่อเดินทางสะดวกขึ้น เราก็มีเวลาให้กันมากขึ้น'],
  ['A place', 'in the ', 'city.', 'ท่ามกลางจังหวะของเมือง ยังมีมุมสงบให้เรากลับมา'],
  ['Light in', 'every ', 'detail.', 'แสงเช้าผ่านกระจก เปลี่ยนโต๊ะริมหน้าต่างให้เป็นมุมโปรด'],
  ['Life', 'happens ', 'here.', 'เพราะสิ่งที่ทำให้ที่นี่เป็นบ้าน คือชีวิตที่เกิดขึ้นภายใน'],
];

const photos = [
  { name: '01-water', focus: 66, depth: .16, pan: -1, sequence: 'water' },
  { name: '02-bangkok', focus: 60, depth: .105, pan: 1 },
  { name: '03-train', focus: 34, depth: .075, pan: -1, sequence: 'train' },
  { name: '04B-ram', focus: 65, depth: .095, pan: 1 },
  { name: '05B-ram', focus: 55, depth: .055, pan: -1 },
  { name: '06B-ram', focus: 16, depth: .085, pan: 1 },
] as const;

const sequences = photos.map(photo => 'sequence' in photo ? photo : null);

function Exposure({ index }: { index: number }) {
  return (
    <picture>
      <source media="(max-width: 720px)" srcSet={`/experience/scene-${index + 1}.webp`} />
      <img className={s.photo} src={`/experience/${photos[index].name}.webp`} alt=""
        fetchPriority={index === 0 ? 'high' : 'low'} decoding="async" />
    </picture>
  );
}

function smoothstep(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export default function Film() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(1);
  const [scene, setScene] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const container = track.current!;
    const viewport = stage.current!;
    const layers = Array.from(viewport.querySelectorAll<HTMLElement>('[data-shot]'), shot => ({
      shot,
      camera: shot.querySelector<HTMLElement>(`.${s.camera}`)!,
      near: shot.querySelector<HTMLElement>(`.${s.near}`)!,
      light: shot.querySelector<HTMLElement>(`.${s.light}`)!,
    }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = window.matchMedia(portraitQuery);
    const players = new Map<number, ReturnType<typeof createImageSequence>>();
    let target = 0;
    let position = 0;
    let lastTick = 0;
    let frame = 0;
    let wasVisible = false;
    let active = -1;
    let loadedMask = 1;

    function paint() {
      const index = Math.min(scenes.length - 1, Math.floor(position));
      if (active !== index) {
        active = index;
        setScene(index);
      }
      // Warm the next still during movement, keeping visited shots for reverse scroll.
      const mask = loadedMask | (1 << index) | (position > 0 && index < photos.length - 1 ? 1 << (index + 1) : 0)
        | (index > 0 ? 1 << (index - 1) : 0);
      if (mask !== loadedMask) {
        loadedMask = mask;
        setLoaded(mask);
      }
      const progress = position - index;
      const fadeIn = index === 0 ? 1 : smoothstep(progress / .24);
      const fadeOut = index === scenes.length - 1 ? 1 : smoothstep((1 - progress) / .24);
      const still = reduced.matches;
      sequences.forEach((source, i) => {
        if (!source) return;
        const local = position - i;
        let player = players.get(i);
        // Warm the approaching end before the crossfade, including on reverse scroll.
        if (still || local < -.42 || local > 1.42) {
          player?.release();
          return;
        }
        if (!player) {
          player = createImageSequence(layers[i].shot.querySelector('canvas')!, source.sequence);
          players.set(i, player);
        }
        player.update(local);
      });
      viewport.style.setProperty('--progress', String(progress));
      viewport.style.setProperty('--opacity', String(still ? 1 : fadeIn * fadeOut));
      viewport.style.setProperty('--lift', still ? '0px' : (fadeOut - fadeIn) * 16 + 'px');
      viewport.style.setProperty('--desk', String(still ? Number(index === 5) : smoothstep((position - 4.75) / .5)));

      // The incoming image dissolves over an opaque outgoing layer in either direction.
      layers.forEach(({ shot, camera, near, light }, i) => {
        const local = position - i;
        const visible = still ? index === i : local > -.24 && local < 1.24;
        if (!visible) {
          if (shot.style.opacity !== '0') shot.style.opacity = '0';
          return;
        }
        const t = (local + .24) / 1.48;
        const drift = t - .5;
        const { pan, depth } = photos[i];
        shot.style.opacity = String(still || i === 0 ? 1 : smoothstep((local + .24) / .48));
        camera.style.transform = still ? 'none' :
          `translate3d(${pan * drift * 3}%, ${-drift * 6}%, 0) scale(${1.08 + t * .075})`;
        // Stretch water and tabletops away from the horizon without splitting vertical edges.
        const scale = 1 + t * depth;
        const vertical = i === 0 || i === 1 || i === 5;
        const plane = i === 4 ? near.querySelector('img') : near;
        if (plane) plane.style.transform = still ? 'none' : `scale(${vertical ? 1 : scale}, ${scale})`;
        light.style.transform = still ? 'none' : `translate3d(${-pan * drift * 14}%, ${-drift * 8}%, 0)`;
        light.style.opacity = still ? '0' : String(.24 + .5 * Math.sin(t * Math.PI));
      });
    }

    function tick(now: number) {
      const elapsed = lastTick ? Math.min(64, now - lastTick) : 16;
      position += (target - position) * (1 - Math.exp(-elapsed / 85));
      if (Math.abs(position - target) < .0005) position = target;
      paint();
      lastTick = position === target ? 0 : now;
      frame = position === target ? 0 : requestAnimationFrame(tick);
    }

    function schedule() {
      const top = container.parentElement!.getBoundingClientRect().top;
      const distance = Math.max(1, container.offsetHeight - viewport.offsetHeight);
      const topVisible = -top > viewport.offsetHeight * .5;
      if (topVisible !== wasVisible) {
        wasVisible = topVisible;
        setShowTop(topVisible);
      }
      target = Math.max(0, Math.min(1, -top / distance)) * scenes.length;
      if (active < 0 || reduced.matches || Math.abs(target - position) > 1.5) {
        cancelAnimationFrame(frame);
        frame = lastTick = 0;
        position = target;
        paint();
      } else if (!frame && position !== target) {
        frame = requestAnimationFrame(tick);
      }
    }

    function resetSource() {
      players.forEach(player => player.destroy());
      players.clear();
      paint();
    }
    portrait.addEventListener('change', resetSource);
    const observer = new ResizeObserver(schedule);
    observer.observe(viewport);
    observer.observe(container);
    reduced.addEventListener('change', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      players.forEach(player => player.destroy());
      portrait.removeEventListener('change', resetSource);
      reduced.removeEventListener('change', schedule);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  function jump(index: number) {
    const rect = track.current!.parentElement!.getBoundingClientRect();
    const distance = track.current!.offsetHeight - stage.current!.offsetHeight;
    window.scrollTo({
      top: window.scrollY + rect.top + Math.ceil(distance * (index === 0 ? 0 : index + 0.25) / scenes.length),
      behavior: 'instant',
    });
  }

  const [line, prefix, accent, caption] = scenes[scene];
  const Heading = scene === 0 ? 'h1' : 'h2';

  return (
    <>
      <header className={s.header}>
        <a className={s.brand} href="#home">
          <Image src="/logo.png" width={96} height={57} alt="" unoptimized />
          <span>ASAKAN<small>CO. LTD</small></span>
        </a>
        <EnterWebsite />
        <a href="#story" className={s.backTop} aria-label="กลับขึ้นบนสุด" title="กลับขึ้นบนสุด"
          hidden={!showTop} onClick={event => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: 'instant' });
            }
          }}>
          <ArrowUp size={20} strokeWidth={1.6} />
        </a>
      </header>
      <Chapter>
        <section ref={track} className={s.track} aria-label="เรื่องราวของอัสสกาญจน์">
          <div ref={stage} className={s.stage} data-scene={scene + 1}>
            {photos.map(({ name, focus }, i) => (
              <div key={name} data-shot={i + 1} className={s.shot} aria-hidden="true">
                <div className={s.camera}>
                  <div className={s.plate} style={{ left: `${focus}%`, translate: `-${focus}% -50%` }}>
                    {(loaded & (1 << i)) !== 0 && <Exposure index={i} />}
                    <div className={s.near}>{(loaded & (1 << i)) !== 0 && <Exposure index={i} />}</div>
                    <div className={s.light} />
                  </div>
                </div>
                {sequences[i] && <canvas className={s.sequence} />}
              </div>
            ))}

            <div className={s.copy}>
              <div>
                <small className={s.chapter}>01 / THE BEGINNING</small>
                <Heading lang="en">{line}<br />{prefix}<em>{accent}</em></Heading>
                <p>{caption}</p>
              </div>
            </div>
            <div className={s.dock}>
              {scene === scenes.length - 1
                ? <a href="#vision"><span><ArrowDown size={21} /></span>ชมบทถัดไป</a>
                : <button className={s.next} onClick={() => jump(scene + 1)}>
                    <span><ArrowDown size={21} strokeWidth={1.4} /></span>เลื่อนเพื่อชมต่อ
                  </button>}
              <nav className={s.controls} aria-label="เลือกฉาก">
                <span>0{scene + 1}</span>
                {scenes.map((item, i) => (
                  <button key={item[0]} aria-label={`ฉากที่ ${i + 1} ${item[3]}`}
                    aria-current={i === scene ? 'step' : undefined} onClick={() => jump(i)} />
                ))}
                <span>06</span>
              </nav>
            </div>
          </div>
        </section>
      </Chapter>
    </>
  );
}

