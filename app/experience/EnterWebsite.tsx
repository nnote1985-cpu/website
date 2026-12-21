import { ArrowDown } from 'lucide-react';
import s from './experience.module.css';

export default function EnterWebsite() {
  return (
    <a href="#home" className={s.cta} lang="en">
      Enter Website <ArrowDown size={18} aria-hidden="true" />
    </a>
  );
}
