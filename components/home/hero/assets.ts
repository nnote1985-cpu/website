// Static imports give each WebP a content-hashed URL without the image optimizer.
import perspective1 from './desktop/perspective1.webp';
import perspective1Mobile from './mobile/perspective1.webp';
import facilities5 from './desktop/facilities5.webp';
import facilities5Mobile from './mobile/facilities5.webp';
import perspective7 from './desktop/perspective7.webp';
import perspective7Mobile from './mobile/perspective7.webp';
import facilities16 from './desktop/facilities16.webp';
import facilities16Mobile from './mobile/facilities16.webp';
import perspective2 from './desktop/perspective2.webp';
import perspective2Mobile from './mobile/perspective2.webp';
import facilities30 from './desktop/facilities30.webp';
import facilities30Mobile from './mobile/facilities30.webp';

export const heroAssets: Record<string, { desktop: string; mobile: string } | undefined> = {
  '/hero/perspective1.webp': { desktop: perspective1.src, mobile: perspective1Mobile.src },
  '/hero/facilities5.webp': { desktop: facilities5.src, mobile: facilities5Mobile.src },
  '/hero/perspective7.webp': { desktop: perspective7.src, mobile: perspective7Mobile.src },
  '/hero/facilities16.webp': { desktop: facilities16.src, mobile: facilities16Mobile.src },
  '/hero/perspective2.webp': { desktop: perspective2.src, mobile: perspective2Mobile.src },
  '/hero/facilities30.webp': { desktop: facilities30.src, mobile: facilities30Mobile.src },
};
