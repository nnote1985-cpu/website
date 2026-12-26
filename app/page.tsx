import Film from './experience/Film';
import Hybrid, { HomeMotionGate } from './experience/Hybrid';
import Chapters from './experience/Chapters';
import { ChapterSnap } from './experience/Chapter';
import s from './experience/experience.module.css';

import { getProjectDetailAccess } from '@/lib/projectAccess';
import type { Metadata } from 'next';
import { absoluteProjectUrl } from '@/lib/projectUrl';
import { JsonLd, contentDate, ORG_ID, WEBSITE_ID, SITE_URL, pageMetadata } from '@/lib/seo';
import FreedomSection from '@/components/home/FreedomSection';
import ServicesSection from '@/components/home/ServicesSection';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import { getContactSettings, lineUrl, telHref } from '@/lib/getContactSettings';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroExperience from '@/components/home/HeroExperience';
import NewsCard from '@/components/home/NewsCard';
import { ArrowRight, Shield, Star, Home, TrendingUp } from 'lucide-react';
import FloatingCTA from '@/components/FloatingCTA';
import PointerTrail from '@/components/PointerTrail';
import Journey from '@/components/Journey';
import CollapsibleSection from '@/components/home/CollapsibleSection';
import PromoBanner from '@/components/home/PromoBanner';
import { DeferredMortgageCalculator } from '@/components/home/DeferredHomeClient';
import ProjectsWithSearch from '@/components/home/ProjectsWithSearch';

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: 'ASAKAN | คอนโดมิเนียมคุณภาพ ราคาเข้าถึงได้ กรุงเทพฯ',
  description: 'ASAKAN ผู้พัฒนาอสังหาริมทรัพย์ชั้นนำ กว่า 25 ปี คอนโดมิเนียมคุณภาพสูง ราคาเริ่มต้น 1.39 ล้านบาท ย่านรามคำแหง พหลโยธิน กรุงเทพฯ',
  path: '/',
  keywords: 'ASAKAN, คอนโด, คอนโดมิเนียม, รามคำแหง, พหลโยธิน, กรุงเทพ, อสังหาริมทรัพย์, ราคาถูก',
});

// --- Interfaces ---
interface Project {
  id: string;
  details_enabled: boolean;
  slug: string;
  name: string;
  status: string;
  type: string;
  floors: number;
  units: number;
  priceMin: number;
  priceMax: number;
  location: string;
  bts: string;
  concept: string;
  description: string;
  image: string;
  isFeatured: boolean;
}

interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  project: string;
  discount: string;
  validUntil: string;
  ctaText: string;
  ctaUrl: string;
  isActive: boolean;
}

interface NewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  publishedAt: string;
  isPublished: boolean;
}

export default function HomePage() {
  return (
    <Hybrid>
      <section className={s.page} id="story" aria-label="ASAKAN Brand Story">
        <Film />
        <Chapters />
        <ChapterSnap />
      </section>
      <div id="home" className={s.home} tabIndex={-1}>
        <div data-hero-hold className={s.heroHold} aria-hidden="true" />
        <HomeMotionGate><CorporateHome /></HomeMotionGate>
        <a className={s.replay} href="#story">↑ Replay Experience</a>
      </div>
    </Hybrid>
  );
}

const homeFaqs = [
  {
    q: 'ASAKAN คือใคร?',
    a: 'ASAKAN คือผู้พัฒนาอสังหาริมทรัพย์ในกรุงเทพฯ ที่พัฒนาโครงการคอนโดมิเนียมและที่อยู่อาศัยมากกว่า 25 ปี',
  },
  {
    q: 'โครงการ ASAKAN อยู่ที่ไหนบ้าง?',
    a: 'โครงการของ ASAKAN อยู่ในทำเลรามคำแหง พหลโยธิน บางชัน และทำเลศักยภาพใกล้รถไฟฟ้าในกรุงเทพฯ',
  },
  {
    q: 'คอนโด ASAKAN ราคาเริ่มต้นเท่าไหร่?',
    a: 'ราคาเริ่มต้นอยู่ที่ 1.39 ล้านบาท โดยราคาและขนาดห้องขึ้นอยู่กับแต่ละโครงการและโปรโมชั่นในช่วงเวลานั้น',
  },
  {
    q: 'ติดต่อฝ่ายขาย ASAKAN ได้อย่างไร?',
    a: 'ติดต่อฝ่ายขายได้ที่เบอร์ 099-198-2940, LINE Official @asakan หรือส่งข้อความผ่านแบบฟอร์มติดต่อบนเว็บไซต์',
  },
];

async function CorporateHome() {
  const [projectsRes, promotionsRes, newsRes, contact] = await Promise.all([
    supabaseAdmin.from('projects').select('*').eq('is_active', true).order('created_at', { ascending: false }),
    supabaseAdmin.from('promotions').select('*').eq('is_active', true),
    supabaseAdmin.from('news').select('*').eq('is_published', true).order('published_at', { ascending: false }).limit(3),
    getContactSettings(),
  ]);

  const access = await getProjectDetailAccess();
  const allProjects: Project[] = (projectsRes.data || []).map((p) => ({ ...p, details_enabled: access[p.id] !== false, priceMin: p.price_min, priceMax: p.price_max, isFeatured: true }));
  const promotions: Promotion[] = (promotionsRes.data || []).map((p) => ({ ...p, isActive: p.is_active, validUntil: p.valid_until, ctaText: p.cta_text, ctaUrl: p.cta_url }));
  const latestNews: NewsItem[] = (newsRes.data || []).map((n) => ({ ...n, isPublished: n.is_published, publishedAt: n.published_at }));

  const listed = allProjects.filter(p => p.details_enabled && p.slug);
  const pageId = SITE_URL + '/#webpage';
  const faqId = SITE_URL + '/#faq';
  const listId = SITE_URL + '/#projects';
  const modified = contentDate(
    '2026-12-25T13:08:33+07:00', // Homepage story published in d947b39
    ...(projectsRes.data ?? []).map(p => p.updated_at),
    ...(promotionsRes.data ?? []).map(p => p.updated_at),
    ...(newsRes.data ?? []).flatMap(n => [n.published_at, n.updated_at]),
  );

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': pageId,
            url: SITE_URL,
            name: metadata.openGraph?.title,
            description: metadata.description,
            inLanguage: 'th-TH',
            isPartOf: { '@id': WEBSITE_ID },
            about: { '@id': ORG_ID },
            dateModified: modified,
            hasPart: { '@id': faqId },
            mainEntity: listed.length ? { '@id': listId } : undefined,
          },
          {
            '@type': 'FAQPage',
            '@id': faqId,
            url: faqId,
            inLanguage: 'th-TH',
            mainEntity: homeFaqs.map(({ q, a }) => ({
              '@type': 'Question', name: q,
              acceptedAnswer: { '@type': 'Answer', text: a },
            })),
          },
          ...(listed.length ? [{
            '@type': 'ItemList',
            '@id': listId,
            name: 'โครงการคอนโดมิเนียม ASAKAN',
            numberOfItems: listed.length,
            itemListElement: listed.map((p, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: p.name,
              url: absoluteProjectUrl(p.slug),
            })),
          }] : []),
        ],
      }} />
      <Header hero />
      <FloatingCTA />

      <div data-journey-track>
      <main className="bg-white relative isolate">
        <Journey />
        {/* 1. HERO SECTION - scroll-driven parallax */}
        <HeroExperience />

        {/* 2. MARQUEE TICKER */}

        {/* 3. PROMOTION BANNER - แถบโปรโมชั่น */}
        {promotions.filter((p) => p.isActive).length > 0 && (
          <PromoBanner promos={promotions.filter((p) => p.isActive)} />
        )}

        {/* 3+4. SEARCH + PROJECTS - live filter */}
        <div id="projects"><ProjectsWithSearch projects={allProjects} /></div>

        {/* 5. TRUST SECTION - Why ASAKAN */}
        <div id="why"><CollapsibleSection label="Why ASAKAN?">
          <section className="py-24 bg-white border-t border-slate-100">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

                {/* ฝั่งซ้าย: หัวข้อและคำโปรย */}
                <div className="lg:col-span-4 lg:sticky lg:top-32 h-fit">
                  <p className="text-[#e53935] font-black text-xs uppercase tracking-[0.3em] mb-4">Brand Proof</p>
                  <h2 className="text-4xl md:text-6xl font-black text-[#1a2d6b] leading-[0.98] tracking-tight mb-6">
                    Why <br />
                    <span className="text-[#e53935]">ASAKAN?</span>
                  </h2>
                  <p className="text-slate-500 text-base md:text-lg leading-relaxed mb-8">
                    กว่า 25 ปีที่เราสร้างสรรค์ที่อยู่อาศัยบนมาตรฐานความคุ้มค่าและความมั่นคง
                    เพื่อส่งมอบคุณภาพชีวิตที่ดีที่สุดให้กับคุณ
                  </p>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
                    <p className="text-sm font-semibold text-[#1a2d6b] leading-relaxed">Your happiness is our hope.</p>
                    <p className="mt-1 text-xs text-slate-500">A home should feel confident, worthwhile, and easy to live in.</p>
                  </div>
                </div>

                {/* ฝั่งขวา: รายการจุดเด่น */}
                <div className="lg:col-span-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
                  {[
                    { icon: <Home size={32} strokeWidth={1.5} />, title: '4,000+ Units Delivered', desc: 'ความไว้วางใจจากครอบครัวอัสสกาญจน์ที่ส่งมอบแล้วทั่วกรุงเทพฯ' },
                    { icon: <Star size={32} strokeWidth={1.5} />, title: 'Premium Quality', desc: 'คัดสรรวัสดุมาตรฐานสากล พร้อมทีมงานตรวจรับมอบมืออาชีพ' },
                    { icon: <Shield size={32} strokeWidth={1.5} />, title: '25 Years Heritage', desc: 'รากฐานที่แข็งแกร่งและประสบการณ์ที่สั่งสมมายาวนานอย่างยั่งยืน' },
                    { icon: <TrendingUp size={32} strokeWidth={1.5} />, title: 'Prime Location', desc: 'เน้นทำเลศักยภาพใกล้รถไฟฟ้า เพื่อการอยู่อาศัยและการลงทุน' },
                  ].map((item, index) => (
                    <div key={item.title} className="group relative bg-white p-5 md:p-8 transition-colors duration-300 hover:bg-slate-50">
                      <span className="absolute top-5 right-5 text-4xl md:text-5xl font-black text-slate-100 group-hover:text-[#e53935]/10 transition-colors duration-300">
                        0{index + 1}
                      </span>

                      <div className="mb-7 flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-full border border-slate-200 text-[#e53935]">
                        {item.icon}
                      </div>

                      <h3 className="text-lg md:text-2xl font-black text-[#1a2d6b] mb-3 leading-tight">
                        {item.title}
                      </h3>

                      <p className="text-slate-500 text-xs md:text-sm leading-relaxed md:pr-4">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </section>
        </CollapsibleSection></div>

        {/* 6. SERVICES - บริการเสริม */}
        <div id="services"><CollapsibleSection label="Service & Care ครบจบในที่เดียว">
          <ServicesSection />
        </CollapsibleSection></div>

        {/* 7. OTHER TOOLS */}
        <div id="finance" className="bg-slate-50">
          <DeferredMortgageCalculator projects={allProjects} />
        </div>

        {/* 8. NEWS SECTION */}
        {latestNews.length > 0 && (
          <section id="news" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6">
              <div className="flex items-end justify-between mb-12">
                <div>
                  {/* 📍 เปลี่ยนเป็นสีแดง */}
                  <p className="text-[#e53935] font-bold tracking-widest text-xs uppercase mb-2">Insight</p>
                  <h2 className="text-4xl font-bold text-slate-900">บทความล่าสุด</h2>
                </div>
                {/* 📍 เปลี่ยน Hover เป็นสีแดง */}
                <Link href="/news" className="text-slate-400 font-bold hover:text-[#e53935] transition-colors flex items-center gap-2">
                  View All <ArrowRight size={18} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-white">
                {latestNews.map((news) => (
                  <NewsCard key={news.id} news={news} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. AEO QUICK ANSWERS */}
        <div id="faq">
        <CollapsibleSection label="คำถามที่พบบ่อย" alwaysCollapsible>
          <section className="py-12 bg-slate-50 border-t border-slate-100">
            <div className="max-w-5xl mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {homeFaqs.map((item) => (
                  <article key={item.q} className="bg-white border border-slate-200 rounded-lg p-5">
                    <h2 className="text-base font-bold text-[#1a2d6b] mb-2">{item.q}</h2>
                    <p className="text-sm leading-relaxed text-slate-600">{item.a}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </CollapsibleSection>
        </div>

        {/* 10. FINAL CTA */}
        <section id="contact" className="py-14 bg-white border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-6">

            {/* Heading */}
            <div className="text-center mb-10">
              <p className="text-[#e53935] font-bold text-xs uppercase tracking-[0.3em] mb-3">Start Your Journey</p>
              <h2 className="text-3xl md:text-4xl md:text-5xl font-black text-[#1a2d6b] tracking-tight mb-3">Ready to Find Your Dream Home?</h2>
              <p className="text-slate-400 text-sm max-w-xl mx-auto">
                ปรึกษาเรื่องกู้ ซื้อ หรือลงทุนคอนโดกับผู้เชี่ยวชาญจาก ASAKAN ได้ฟรี ไม่มีค่าใช้จ่าย
              </p>
            </div>

            {/* Contact Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* โทรศัพท์ */}
              <a
                href={telHref(contact.phone[0])}
                className="group flex items-center gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-4 hover:border-[#1a2d6b] hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#f0f4ff] flex items-center justify-center shrink-0 group-hover:bg-[#1a2d6b] transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1a2d6b] group-hover:text-white transition-colors"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.89 12a19.79 19.79 0 0 1-3-8.59A2 2 0 0 1 3.89 1.5h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">โทรหาเรา</p>
                  <p className="text-[#1a2d6b] font-bold text-sm">{contact.phone[0]}</p>
                </div>
              </a>

              {/* LINE */}
              <a
                href={lineUrl(contact.line)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-4 hover:border-[#00c300] hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#f0fff0] flex items-center justify-center shrink-0 group-hover:bg-[#00c300] transition-colors">
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" className="text-[#00c300] group-hover:text-white transition-colors">
                    <path d="M8 0C3.582 0 0 3.13 0 6.993c0 3.492 3.1 6.407 7.286 6.926l-.288 1.073c-.049.183.118.35.3.3l3.3-1.07C13.2 13.2 16 10.3 16 6.993 16 3.13 12.418 0 8 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">LINE Official</p>
                  <p className="text-[#1a2d6b] font-bold text-sm">{contact.line}</p>
                </div>
              </a>

              {/* ติดต่อออนไลน์ */}
              <Link
                href="/contact"
                className="group flex items-center gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-4 hover:border-[#e53935] hover:shadow-md transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0 group-hover:bg-[#e53935] transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#e53935] group-hover:text-white transition-colors"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase tracking-wider mb-0.5">ส่งข้อความ</p>
                  <p className="text-[#1a2d6b] font-bold text-sm">ติดต่อโครงการ</p>
                </div>
              </Link>
            </div>

          </div>
        </section>

        {/* 11. EMOTIONAL BRAND SECTION */}
        <FreedomSection />

      </main>
      <div aria-hidden="true" style={{ height: 'var(--journey-hold, 0px)' }} />
      </div>

      <Footer />
    </>
  );
}
