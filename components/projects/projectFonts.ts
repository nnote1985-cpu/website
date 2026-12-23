import { Kanit } from 'next/font/google';
import localFont from 'next/font/local';

// Restrict Prompt to Latin so Thai continues to use Kanit.
export const projectFont = localFont({
  src: [
    { path: './fonts/Prompt-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Prompt-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/Prompt-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [{ prop: 'unicode-range', value: 'U+0000-024F,U+2000-206F,U+20A0-20CF' }],
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
  fallback: ['var(--font-project-thai)', 'sans-serif'],
});

export const projectThaiFont = Kanit({
  subsets: ['thai'],
  preload: false,
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-project-thai',
});
