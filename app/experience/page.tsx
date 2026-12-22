import Film from './Film';
import HomePage, { metadata as homeMetadata } from '../page';
import Hybrid, { HomeMotionGate } from './Hybrid';
import Chapters from './Chapters';
import { ChapterSnap } from './Chapter';
import s from './experience.module.css';

export const metadata = {
  ...homeMetadata,
  // The story lives at its own URL until it replaces the homepage.
  alternates: { ...homeMetadata.alternates, canonical: '/experience' },
  robots: { index: false, follow: false },
};

export const revalidate = 3600;

export default function Experience() {
  return (
    <Hybrid>
      <section className={s.page} id="story" aria-label="ASAKAN Brand Story">
        <Film />
        <Chapters />
        <ChapterSnap />
      </section>
      <div id="home" className={s.home} tabIndex={-1}>
        <div data-hero-hold className={s.heroHold} aria-hidden="true" />
        <HomeMotionGate><HomePage /></HomeMotionGate>
        <a className={s.replay} href="#story">↑ Replay Experience</a>
      </div>
    </Hybrid>
  );
}
