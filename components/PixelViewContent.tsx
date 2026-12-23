'use client';

import { trackVisit } from '@/lib/trackVisit';
import { useEffect } from 'react';

export default function PixelViewContent({ name, value }: { name: string; value: number }) {
  useEffect(() => {
    trackVisit(undefined, { content_name: name, value });
  }, [name, value]);

  return null;
}
