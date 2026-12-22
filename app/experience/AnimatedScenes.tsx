'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import s from './chapters.module.css';

const roomMobileQuery = '(max-width: 800px)';

function Photo({ name, alt = '' }: {name: string; alt?: string}) {
  return <Image src={`/experience/${name}.webp`} alt={alt} fill unoptimized />;
}

function useChapterProgress() {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const target = useMotionValue(0);
  const progress = useSpring(target, { stiffness: 130, damping: 24, restDelta: 0.0001 });

  useEffect(() => {
    if (reduce) return;
    const track = section.current!;
    // Measure the normal-flow wrapper, not the sticky, scaled section.
    const wrapper = track.parentElement!;
    const stage = track.firstElementChild as HTMLElement;
    function update() {
      const travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      const position = -wrapper.getBoundingClientRect().top / travel;
      target.set(Math.min(1, Math.max(0, position)));
    }
    update();
    progress.jump(target.get());
    const observer = new ResizeObserver(update);
    observer.observe(track);
    observer.observe(stage);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [progress, reduce, target]);

  return { section, progress, reduce, scroll: target };
}

export function Vision() {
  const { section, progress, scroll } = useChapterProgress();
  const outline = useTransform(progress, [.04, .30], [.055, 1]);
  const columns = useTransform(progress, [.18, .41], [0, 1]);
  const windows = useTransform(progress, [.28, .50], [435, 130]);
  // Keep the spring for drafting, but tie the photo directly to scroll so
  // a quick swipe cannot leave the blueprint covering the finished building.
  const reveal = useTransform(scroll, [.55, .82], ['0% 0%', '0% 100%']);
  const mask = useTransform(scroll, value => value >= .82 ? 'none' : '');

  return (
    <section ref={section} className={`${s.sequence} ${s.vision}`} data-sequence>
      <div className={s.scene}>
        <div className={s.elevation}>
          <svg viewBox="0 0 1000 562" aria-hidden="true">
            <defs>
              <pattern id="windows" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M1 1H8V9H1Z" fill="none" stroke="#caecff" strokeWidth=".65" />
              </pattern>
              <clipPath id="window-levels">
                <motion.rect x="560" y={windows} width="140" height="310" />
              </clipPath>
            </defs>
            <path d="M508 108H760 M505 438H800 M548 75V475 M712 75V475 M70 511L1000 283 M303 562L1000 310" stroke="#95bcc8" strokeWidth=".6" />
            <path d="M562 436V134H582V119H662V127H697V436Z" fill="none" stroke="#b3dbea" strokeOpacity=".25" />
            <path d="M563 135H695V235H563Z M563 254H695V433H563Z" fill="url(#windows)" clipPath="url(#window-levels)" />
            <motion.path style={{pathLength:outline}} d="M562 436V134H582V119H662V127H697V436Z" fill="none" stroke="white" strokeWidth="1.8" />
            <motion.path style={{pathLength:columns}} d="M583 434V119M673 126V436M562 236H697V253H562" fill="none" stroke="#ffe5bc" strokeWidth="1.4" />
          </svg>
          <motion.div className={s.exposure} style={{ maskPosition: reveal, maskImage: mask }}>
            <Image src="/experience/ramWide.webp" alt="ภาพจำลอง Elysium Ram Interchange"
              fill unoptimized loading="eager" fetchPriority="high" />
          </motion.div>
        </div>
        <div className={s.words}>
          <small>02 / THE VISION</small>
          <h2>From a line<br />to a <em>landmark.</em></h2>
          <p>จากเส้นร่างแรก สู่พื้นที่อยู่อาศัยที่เชื่อมคนกับเมือง</p>
        </div>
      </div>
    </section>
  );
}

const details = [
  ['แสงธรรมชาติ','มุมริมหน้าต่างรับแสงเช้า เหมาะสำหรับนั่งอ่านหนังสือก่อนเริ่มวัน'],
  ['การถ่ายเทอากาศ','ลองดูแนวช่องเปิดและพื้นที่ข้างหน้าต่างที่เว้นไว้ให้อากาศผ่าน'],
  ['การใช้พื้นที่','ตำแหน่งโต๊ะและโซฟาเว้นทางเดินจากประตูไปถึงหน้าต่าง'],
  ['วัสดุ','พื้นโทนไม้อ่อนช่วยขับสีอบอุ่นของผนังและเฟอร์นิเจอร์'],
];

export function Details() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { section, progress, reduce, scroll } = useChapterProgress();
  const [detail, select] = useState(0);
  const [spread, setSpread] = useState(false);
  // Scrub one paused timeline in either direction, then hold the assembled room.
  const phase = useTransform(progress, [.04, .43, .54, .90], [0, 1, 1, 0]);
  const position = useTransform(() => {
    const raw = scroll.get();
    const eased = phase.get();
    return raw >= .94 || raw <= .01 ? 0 : eased;
  });
  useMotionValueEvent(position, 'change', value => {
    if (!reduce) setSpread(value >= .5);
  });

  const [useStills, setUseStills] = useState(false);
  const manualFrame = reduce && spread;
  const model = useRef<ReturnType<typeof import('./celineRoom').buildRoom> | null>(null);
  const fallback = useRef<HTMLPictureElement>(null);
  const manual = useRef(false);
  useEffect(() => {
    manual.current = !!manualFrame;
    const value = reduce ? Number(manualFrame) : position.get();
    model.current?.draw(value);
    if (fallback.current) fallback.current.style.opacity = String(value);
  }, [manualFrame, reduce, position, useStills]);
  useEffect(() => {
    const surface = canvas.current!;
    let alive = true;
    let near = false;
    let attempted = false;
    function render() {
      if (!near) return;
      const value = reduce ? Number(manual.current) : position.get();
      if (model.current) model.current.draw(value);
      else if (fallback.current) fallback.current.style.opacity = String(value);
    }
    async function init() {
      attempted = true;
      try {
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
        if (connection?.saveData || !window.WebGL2RenderingContext) {
          setUseStills(true);
          return;
        }
        const { buildRoom } = await import('./celineRoom');
        if (!alive) return;
        model.current = buildRoom(surface);
        render();
      } catch {
        if (alive) setUseStills(true);
      }
    }
    function lost() {
      setUseStills(true);
      model.current?.dispose();
      model.current = null;
      render();
    }
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near && !attempted) void init();
      render();
    }, { rootMargin: '750px 0px' });
    observer.observe(surface);
    surface.addEventListener('webglcontextlost', lost);
    const unsubscribe = position.on('change', render);
    return () => {
      alive = false;
      observer.disconnect();
      surface.removeEventListener('webglcontextlost', lost);
      unsubscribe();
      model.current?.dispose();
      model.current = null;
    };
  }, [position, reduce]);

  function toggleRoom() {
    if (reduce) return setSpread(!spread);
    const track = section.current!;
    const start = window.scrollY + track.parentElement!.getBoundingClientRect().top;
    const travel = track.offsetHeight - (track.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({ top: start + travel * (spread ? .97 : .5), behavior: 'smooth' });
  }

  return (
    <section ref={section} className={s.details} data-sequence>
      <div className={s.split}>
        <div>
          <small>03 / THE DETAILS</small>
          <h2>Room for <br /><em>living.</em></h2>
          <div className={s.tabs}>{details.map(([label],i)=>
            <button key={label} aria-pressed={detail===i} onClick={()=>select(i)}>{label}</button>)}</div>
          <p aria-live="polite">{details[detail][1]}</p>
        </div>
        <div className={s.model}>
          <div className={s.room}>
            {useStills && <>
            <picture>
              <source media={roomMobileQuery} srcSet="/experience/celine-v2/mobile/000.webp" />
              <img src="/experience/celine-v2/desktop/000.webp" alt="ภาพจำลองห้อง The Celine พร้อมโซฟา โต๊ะเครื่องแป้งและเตียงนอน" loading="lazy" />
            </picture>
            <picture ref={fallback}>
              <source media={roomMobileQuery} srcSet="/experience/celine-v2/mobile/119.webp" />
              <img src="/experience/celine-v2/desktop/119.webp" alt="" loading="lazy" />
            </picture>
            </>}
            <canvas ref={canvas} role="img" aria-label="แบบจำลองห้อง The Celine แสดงชั้นผนัง ฝ้า เฟอร์นิเจอร์และพื้น" />
          </div>
          <div className={s.roomCaption}>
            <button className={s.toggle} onClick={toggleRoom}>{spread?'ประกอบห้อง':'แยกชั้นห้อง'}</button>
            <small>THE CELINE · ภาพจำลองแนวคิด</small>
          </div>
        </div>
      </div>
    </section>
  );
}

const hours = [
  ['06:30','home','แสงแรกที่ลอดผ่านม่าน'],
  ['09:00','desk','เริ่มงานที่โต๊ะริมหน้าต่าง'],
  ['12:00','swim','พักสายตาริมสระ'],
  ['17:30','garden','นั่งพักใต้ร่มไม้'],
  ['19:00','pool','ว่ายน้ำเมื่อเมืองเริ่มเปิดไฟ'],
  ['22:00','night','ปล่อยให้เมืองค่อย ๆ เงียบลง'],
];

export function Day() {
  const track = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [hour, setHour] = useState(0);
  const {scrollYProgress} = useScroll({target: track, offset: ['start start','end end']});
  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (!reduce) setHour(Math.max(0, Math.min(hours.length - 1, Math.floor(value * hours.length))));
  });
  function choose(i: number) {
    if (reduce) return setHour(i);
    const rect = track.current!.parentElement!.getBoundingClientRect();
    const travel = track.current!.offsetHeight - window.innerHeight;
    window.scrollTo({top: window.scrollY + rect.top + travel * (i + .5) / hours.length, behavior:'instant'});
  }
  return <section ref={track} className={`${s.sequence} ${s.day}`} data-sequence>
    <div className={s.scene}>
    {hours.map(([time,photo],i)=><div key={time} className={s.moment} style={{opacity:i===hour?1:0}}><Photo name={photo}/></div>)}
    <div className={s.words}>
      <small>04 / A DAY IN YOUR LIFE</small>
      <h2>{hours[hour][0]}</h2>
      <p aria-live="polite">{hours[hour][2]}</p>
      <div className={s.tabs}>{hours.map(([time],i)=>
        <button key={time} aria-pressed={hour===i} onClick={()=>choose(i)}>{time}</button>)}</div>
    </div>
    </div>
  </section>;
}

export function City() {
  const track = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({target:track, offset:['start start','end end']});
  const fade = useTransform(scrollYProgress,[0,.9],[1,0]);
  const reduce = useReducedMotion();
  return <section ref={track} className={s.sequence} data-sequence>
    <div className={s.scene}>
      <div className={s.exposure}><Photo name="sky"/></div>
      <motion.div className={s.exposure} style={{opacity:reduce?1:fade}}>
        <Photo name="balcony" alt="พื้นที่พักผ่อนริมกระจกของ Elysium Ram Interchange"/>
      </motion.div>
      <div className={s.words}>
        <small>05 / BEYOND THE ROOM</small>
        <h2>Out into<br />the <em>city.</em></h2>
        <p>จากระเบียงที่มองเห็นเมือง สู่ย่านที่คุณใช้ชีวิตทุกวัน</p>
      </div>
    </div>
  </section>;
}
