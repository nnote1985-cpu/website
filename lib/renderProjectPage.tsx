import { getProjectDetailAccess } from '@/lib/projectAccess';
import { notFound } from 'next/navigation';
import ComingSoon from '@/components/projects/ComingSoon';
import Image from 'next/image';
import { supabaseAdmin } from '@/lib/supabase';
import Footer from '@/components/Footer';
import PixelViewContent from '@/components/PixelViewContent';
import ProjectNavbar from '@/components/projects/ProjectNavbar';
import ProjectContent from '@/components/projects/ProjectContent';
import dynamic from 'next/dynamic';
import RegisterFormDark from '@/components/projects/RegisterFormDark';
import ProjectPixel from '@/components/ProjectPixel';
import ProjectPopup from '@/components/ProjectPopup';
import FloatingProjectCTA from '@/components/projects/FloatingProjectCTA';
import PromoHeroWrapper from '@/components/projects/PromoHeroWrapper';
import type { Metadata } from 'next';
import { absoluteProjectUrl } from '@/lib/projectUrl';
import { JsonLd, contentDate, WEBSITE_ID, pageMetadata } from '@/lib/seo';
import projectsData from '@/data/projects.json';
import fs from 'node:fs';
import path from 'node:path';

type LocalProject = {
  slug?: string;
  image?: string;
  heroImage?: string;
  promoBanner?: string;
  gallery?: unknown;
  floorPlans?: string[];
  floorPlanNames?: string[];
  roomPlans?: unknown;
};

const localProjects = projectsData as LocalProject[];

function getLocalProject(slug: string) {
  return localProjects.find((project) => project.slug === slug);
}

function localPublicAssetExists(src: string) {
  if (!src.startsWith('/')) return false;
  return fs.existsSync(path.join(process.cwd(), 'public', decodeURIComponent(src).replace(/^\//, '')));
}

function isUsableAssetPath(src: unknown): src is string {
  if (typeof src !== 'string' || src.trim() === '') return false;
  if (/^https?:\/\//.test(src)) return true;
  return localPublicAssetExists(src);
}

function collectAssetLikeStrings(value: unknown): string[] {
  if (typeof value === 'string') {
    return /^https?:\/\//.test(value) || value.startsWith('/') ? [value] : [];
  }
  if (Array.isArray(value)) return value.flatMap(collectAssetLikeStrings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectAssetLikeStrings);
  }
  return [];
}

function preferSupabaseAsset<T>(supabaseValue: T, localValue: T | undefined): T | undefined {
  const assetPaths = collectAssetLikeStrings(supabaseValue);
  return assetPaths.length > 0 && assetPaths.every(isUsableAssetPath) ? supabaseValue : localValue;
}

export async function getProjectMetadata(slug: string): Promise<Metadata> {
  const localProject = getLocalProject(slug);
  const { data } = await supabaseAdmin
    .from('projects')
    .select('id, name, description, price_min, location, meta_title, meta_description, meta_keywords, image')
    .eq('slug', slug)
    .single();
  if (!data) return { title: 'Not Found', robots: { index: false, follow: false } };
  if ((await getProjectDetailAccess())[data.id] === false) {
    return { title: { absolute: `${data.name} | เร็วๆ นี้ | ASAKAN` }, robots: { index: false, follow: true } };
  }

  const title = data.meta_title || `${data.name} | คอนโดมิเนียม ASAKAN`;
  const description =
    data.meta_description ||
    (data.description
      ? data.description.slice(0, 160)
      : `${data.name} คอนโดมิเนียมคุณภาพจาก ASAKAN ย่าน${data.location || ''} ราคาเริ่มต้น ${data.price_min ? (data.price_min / 1000000).toFixed(2) + ' ล้านบาท' : ''}`);
  const keywords =
    data.meta_keywords || `${data.name}, ASAKAN, คอนโด, คอนโดมิเนียม, ${data.location || ''}, อสังหาริมทรัพย์`;
  const cover = preferSupabaseAsset(data.image, localProject?.image);

  // Share cards use the project's own cover; the brand card only covers a project without one
  return pageMetadata({
    title,
    description,
    keywords,
    path: absoluteProjectUrl(slug),
    image: cover ? { url: cover, alt: data.name } : null,
  });
}

export async function renderProjectPage(slug: string) {
  const localProject = getLocalProject(slug);
  const { data } = await supabaseAdmin.from('projects').select('*').eq('slug', slug).single();
  if (!data) notFound();
  // แอดมินปิดหน้ารายละเอียดไว้ → แสดง Coming Soon ที่ URL เดิม เปิดโครงการเมื่อไรก็กลับเป็นหน้าจริงเอง
  if ((await getProjectDetailAccess())[data.id] === false) return <ComingSoon projectName={data.name} />;

  const project = {
    ...data,
    projectSections: data.project_sections,
    image: preferSupabaseAsset(data.image, localProject?.image),
    nameEn: data.name_en,
    priceMin: data.price_min,
    priceMax: data.price_max,
    conceptArticle: data.concept_article,
    conceptImage: data.concept_image,
    projectArea: data.project_area,
    descriptionEn: data.description_en,
    heroImage: preferSupabaseAsset(data.hero_image, localProject?.heroImage),
    promoBanner: preferSupabaseAsset(data.promo_banner, localProject?.promoBanner),
    promoBannerMobile: data.promo_banner_mobile,
    fbPixelId: data.fb_pixel_id || '',
    facebookUrl: data.facebook_url || '',
    lineUrl: data.line_url || '',
    phone: data.phone || '',
    popupImage: data.popup_image || '',
    popupUrl: data.popup_url || '',
    videoUrl: data.video_url || '',
    facilities: data.facilities || [],
    gallery: localProject?.gallery || data.gallery,
    floorPlans: localProject?.floorPlans || data.floor_plans,
    floorPlanNames: localProject?.floorPlans ? localProject.floorPlanNames : undefined,
    roomPlans: localProject?.roomPlans || data.room_plans,
    googleMapUrl: data.google_map_url,
    isFeatured: true,
    isSoldOut: data.status === 'sold-out',
  };

  let HeroSection = null;
  if (slug.includes('elysium')) {
    const ElysiumCustom = dynamic(() => import('@/components/projects/custom/ElysiumCustom'));
    HeroSection = <ElysiumCustom project={project} />;
  } else if (slug === 'the-celine-bang-chan') {
    const CelineCustom = dynamic(() => import('@/components/projects/custom/CelineCustom'));
    HeroSection = <CelineCustom project={project} />;
  } else if (slug.includes('wela')) {
    const WelaCustom = dynamic(() => import('@/components/projects/custom/WelaCustom'));
    HeroSection = <WelaCustom project={project} />;
  }

  if (HeroSection && !slug.includes('elysium') && project.promoBanner) {
    HeroSection = (
      <PromoHeroWrapper
        promoBanner={project.promoBanner}
        promoBannerMobile={project.promoBannerMobile}
        fallbackHero={HeroSection}
        projectName={project.name}
        projectSlug={project.slug}
        phone={project.phone}
        accentColor={slug === 'the-celine-bang-chan' ? '#cca464' : '#e53935'}
      />
    );
  }

  const residenceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Residence',
    '@id': absoluteProjectUrl(project.slug) + '#residence',
    name: project.name,
    description: project.description || '',
    url: absoluteProjectUrl(project.slug),
    image: project.heroImage || project.image || '',
    numberOfRooms: project.units || undefined,
    numberOfFloors: project.floors || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: project.location || 'กรุงเทพมหานคร',
      addressCountry: 'TH',
    },
    offers: project.priceMin ? {
      '@type': 'Offer',
      price: project.priceMin,
      priceCurrency: 'THB',
      availability: project.isSoldOut ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    } : undefined,
    amenityFeature: project.features?.map((f: string) => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'หน้าแรก', item: 'https://www.asakan.co.th' },
      { '@type': 'ListItem', position: 2, name: 'โครงการ', item: 'https://www.asakan.co.th/projects' },
      { '@type': 'ListItem', position: 3, name: project.name, item: absoluteProjectUrl(project.slug) },
    ],
  };

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': absoluteProjectUrl(project.slug) + '#webpage',
        url: absoluteProjectUrl(project.slug),
        name: project.name,
        inLanguage: 'th-TH',
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': residenceSchema['@id'] },
        dateModified: contentDate(data.updated_at),
      }} />
      <JsonLd data={residenceSchema} />
      <JsonLd data={breadcrumbSchema} />
      <PixelViewContent name={project.name} value={project.priceMin} />
      {project.fbPixelId && (
        <ProjectPixel pixelId={project.fbPixelId} projectName={project.name} priceMin={project.priceMin} />
      )}
      {project.popupImage && (
        <ProjectPopup image={project.popupImage} url={project.popupUrl} projectSlug={project.slug} />
      )}
      <ProjectNavbar project={project} />
      <FloatingProjectCTA phone={project.phone} lineUrl={project.lineUrl} />

      <main className="bg-white pt-16 md:pt-20">
        {HeroSection ? (
          HeroSection
        ) : (
          <section className="relative min-h-[90vh] flex flex-col lg:flex-row bg-[#1a2d6b]">
            {project.promoBanner ? (
              <div className="relative w-full lg:w-2/3 h-[50vh] lg:h-auto bg-[#0d1838] flex items-center justify-center p-4">
                <Image
                  src={project.promoBanner}
                  fill
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className="object-contain md:object-cover rounded-xl shadow-2xl p-4"
                  alt={`Promotion for ${project.name}`}
                />
              </div>
            ) : (
              <div className="relative w-full lg:w-2/3 h-[50vh] lg:h-auto overflow-hidden bg-black">
                <Image
                  src={project.heroImage || project.image}
                  fill
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className="object-cover opacity-60 mix-blend-luminosity"
                  alt={project.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a2d6b] via-transparent to-transparent" />
                <div className="absolute bottom-10 left-8 md:left-12 text-white z-10 max-w-xl">
                  <p className="text-[#e53935] font-black tracking-widest text-sm mb-2 uppercase">{project.type}</p>
                  <h1 className="text-4xl md:text-6xl font-black uppercase leading-tight mb-2">{project.name}</h1>
                  <p className="text-lg md:text-xl font-light text-white/80">{project.concept}</p>
                </div>
              </div>
            )}
            <div id="register" data-register-form="true" className="scroll-mt-24 w-full lg:w-1/3 bg-[#1a2d6b] p-8 md:p-12 lg:p-16 flex flex-col justify-center text-white border-l border-white/10">
              <div className="mb-8">
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-6 bg-[#e53935]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#e53935]">Private Appointment</p>
                </div>
                <h3 className="mt-4 text-[34px] font-bold leading-[1.05] tracking-tight">Register Now</h3>
                <p className="mt-2 text-base font-semibold text-white/85">{project.name}</p>
              </div>
              <RegisterFormDark projectName={project.name} />
            </div>
          </section>
        )}
        <ProjectContent project={project} />
      </main>
      <Footer />
    </>
  );
}
