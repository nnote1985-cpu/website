import Film from './Film';
import HomePage from '../page';
import Hybrid, { DeferredHome } from './Hybrid';
import Chapters from './Chapters';
import { ChapterSnap } from './Chapter';
import s from './experience.module.css';

export const metadata = {
  title: { absolute: 'Life, by Design. | ASAKAN' },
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
        <DeferredHome><HomePage /></DeferredHome>
        <a className={s.replay} href="#story">↑ Replay Experience</a>
      </div>
    </Hybrid>
  );
}
