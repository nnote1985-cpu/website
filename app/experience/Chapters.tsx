'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import EnterWebsite from './EnterWebsite';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import s from './chapters.module.css';
import Chapter from './Chapter';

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

  return { section, progress, reduce };
}

function Vision() {
  const { section, progress } = useChapterProgress();
  const outline = useTransform(progress, [.04, .30], [.055, 1]);
  const columns = useTransform(progress, [.18, .41], [0, 1]);
  const windows = useTransform(progress, [.28, .50], [435, 130]);
  const reveal = useTransform(progress, [.62, .95], ['0% 0%', '0% 100%']);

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
          <motion.div className={s.exposure} style={{maskPosition:reveal}}><Photo name="ramWide" alt="ภาพจำลอง Elysium Ram Interchange" /></motion.div>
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

function Details() {
  const { section, progress, reduce } = useChapterProgress();
  const [detail, select] = useState(0);
  const [spread, setSpread] = useState(false);
  // A single reversible timeline keeps all five parts together at both ends.
  const phase = useTransform(progress, [.04, .43, .57, .94], [0, 1, 1, 0]);
  const roof = useTransform(phase, [0, .2], [0, 1]);
  const glass = useTransform(phase, [.2, .4], [0, 1]);
  const wall = useTransform(phase, [.4, .6], [0, 1]);
  const furniture = useTransform(phase, [.6, .8], [0, 1]);
  const floor = useTransform(phase, [.8, 1], [0, 1]);
  useMotionValueEvent(phase, 'change', value => setSpread(value >= .5));

  function toggleRoom() {
    if (reduce) return setSpread(!spread);
    const track = section.current!;
    const start = window.scrollY + track.parentElement!.getBoundingClientRect().top;
    const travel = track.offsetHeight - (track.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({ top: start + travel * (spread ? .97 : .5), behavior: 'smooth' });
  }

  const layers = reduce ? undefined : {
    '--roof': roof, '--glass': glass, '--wall': wall, '--furniture': furniture, '--floor': floor,
  };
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
        <div className={s.model} data-layer={detail} data-open={spread}>
          <motion.div className={s.room} aria-hidden="true" style={layers as CSSProperties}>
            <div className={s.floor}/>
            <div className={s.wall}/>
            <div className={s.glass}/>
            <div className={s.furniture}><b/><i/><span/></div>
            <div className={s.roof}/>
          </motion.div>
          <button className={s.toggle} onClick={toggleRoom}>{spread?'ประกอบห้อง':'แยกชั้นห้อง'}</button>
          <small>แบบจำลองแนวคิด</small>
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

function Day() {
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

function City() {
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

export default function Chapters() {
  return <div className={s.story}>
    <Chapter id="vision"><Vision/></Chapter>
    <Chapter><Details/></Chapter>
    <Chapter><Day/></Chapter>
    <Chapter><City/></Chapter>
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
