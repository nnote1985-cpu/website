'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackVisit } from '@/lib/trackVisit';
import Script from 'next/script';
import { Suspense } from 'react';

declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
    _fbq: (...args: unknown[]) => void;
  }
}

function PixelPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  useEffect(() => {
    trackVisit();
  }, [pathname, query]);

  return null;
}

export default function FacebookPixel({ pixelId }: { pixelId: string }) {
  if (!pixelId) return null;

  return (
    <>
      {/* Queue immediately, but keep the third-party library off the initial render path. */}
      <script
        id="fb-pixel"
        data-pixel={pixelId}
        dangerouslySetInnerHTML={{ __html: `
          (function(w, id) {
            if (w.asakanPixel) return;
            if (!w.fbq) {
              var q = w.fbq = function() {
                if (q.callMethod) q.callMethod.apply(q, arguments);
                else q.queue.push(arguments);
              };
              if (!w._fbq) w._fbq = q;
              q.push = q; q.loaded = true; q.version = '2.0'; q.queue = [];
            }
            w.asakanPixel = {
              site: id, url: location.pathname + location.search,
              initialized: [id], viewed: [id], content: []
            };
            w.fbq('init', id);
            w.fbq('trackSingle', id, 'PageView');
          })(window, document.currentScript.dataset.pixel);
        ` }}
      />
      <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="lazyOnload" />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
      <Suspense fallback={null}>
        <PixelPageView />
      </Suspense>
    </>
  );
}
