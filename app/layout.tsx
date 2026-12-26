import { JsonLd, ORG_ID, SITE_URL, WEBSITE_ID } from '@/lib/seo';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import { Anuphan, Prompt } from 'next/font/google';
import './globals.css';
import './gallery.css';
import { supabaseAdmin } from '@/lib/supabase';
import FacebookPixel from '@/components/FacebookPixel';
import GoogleAnalytics from '@/components/GoogleAnalytics';

const anuphanFont = Anuphan({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-anuphan',
  display: 'swap',
});

const promptFont = Prompt({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-prompt',
  display: 'swap',
});

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  siteDescriptionEn: string;
  metaKeywords: string;
  ogImage: string;
  facebookPixelId: string;
  googleAnalyticsId: string;
}

const defaultSettings: SiteSettings = {
  siteName: 'ASAKAN',
  siteDescription: 'ASAKAN - ผู้พัฒนาอสังหาริมทรัพย์ชั้นนำ',
  siteDescriptionEn: 'ASAKAN - Leading real estate developer in Bangkok',
  metaKeywords: 'คอนโด, ASAKAN, กรุงเทพ',
  ogImage: '/images/og-image.jpg',
  facebookPixelId: '',
  googleAnalyticsId: '',
};

async function getSettings(): Promise<SiteSettings> {
  try {
    const { data } = await supabaseAdmin.from('settings').select('data').eq('id', 1).single();
    // Saved settings may not carry every key (the admin form has no ogImage field), so keep defaults underneath
    const saved = (data?.data ?? {}) as Partial<SiteSettings>;
    return { ...defaultSettings, ...Object.fromEntries(Object.entries(saved).filter(([, v]) => v !== '' && v != null)) };
  } catch {
    return defaultSettings;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();

  return {
    metadataBase: new URL('https://www.asakan.co.th'),
    title: {
      default: `${settings.siteName} | คอนโดมิเนียมคุณภาพ ราคาเข้าถึงได้`,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.siteDescription,
    keywords: settings.metaKeywords,
    authors: [{ name: settings.siteName }],
    creator: settings.siteName,
    publisher: settings.siteName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'th_TH',
      siteName: settings.siteName,
      title: `${settings.siteName} | คอนโดมิเนียมคุณภาพ ราคาเข้าถึงได้`,
      description: settings.siteDescription,
      images: [{ url: settings.ogImage, width: 1200, height: 630, alt: `${settings.siteName}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${settings.siteName} | คอนโดมิเนียมคุณภาพ`,
      description: settings.siteDescription,
      images: [settings.ogImage],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const pixelId = settings.facebookPixelId || '';
  const gaId = settings.googleAnalyticsId || '';

  return (
    // 📍 3. เปลี่ยนตัวแปรฟอนต์ที่ html และ body
    <html lang="th" className={`${anuphanFont.variable} ${promptFont.variable}`} data-scroll-behavior="smooth">
      <head>
        <meta name="theme-color" content="#1a2d6b" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': ['Organization', 'RealEstateAgent'],
              '@id': ORG_ID,
              legalName: 'บริษัท อัสสกาญจน์ จำกัด',
              name: 'ASAKAN',
              alternateName: 'อัสสกาญจน์',
              url: SITE_URL,
              logo: 'https://www.asakan.co.th/logo.png',
              description: 'ผู้พัฒนาอสังหาริมทรัพย์ คอนโดมิเนียมคุณภาพในกรุงเทพฯ',
              address: {
                '@type': 'PostalAddress',
                streetAddress: '191 ถนนรามคำแหง',
                addressLocality: 'สะพานสูง',
                addressRegion: 'กรุงเทพมหานคร',
                postalCode: '10240',
                addressCountry: 'TH',
              },
              telephone: '+66-99-198-2940',
              email: 'asakanmkt@gmail.com',
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'sales',
                telephone: '+66-99-198-2940',
                availableLanguage: 'th',
              },
              sameAs: ['https://www.facebook.com/Asakandevelopment'],
              foundingDate: '2001',
              areaServed: { '@type': 'City', name: 'Bangkok' },
              priceRange: '฿฿',
            },
            {
              '@type': 'WebSite',
              '@id': WEBSITE_ID,
              url: SITE_URL,
              name: 'ASAKAN',
              alternateName: 'อัสสกาญจน์',
              inLanguage: 'th-TH',
              publisher: { '@id': ORG_ID },
            },
          ],
        }} />
      </head>
      <body className="antialiased">
        {gaId && <GoogleAnalytics gaId={gaId} />}
        {pixelId && <FacebookPixel pixelId={pixelId} />}
        {children}
        {process.env.VERCEL_ENV === 'production' && <SpeedInsights />}
      </body>
    </html>
  );
}
