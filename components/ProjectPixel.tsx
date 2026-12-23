'use client';

import { trackVisit } from '@/lib/trackVisit';
import { useEffect } from 'react';

/**
 * ยิง FB Pixel เพิ่มเติมสำหรับโครงการเดี่ยว
 * - init pixel ของโครงการ (แยกจาก global ASAKAN pixel)
 * - ยิง ViewContent พร้อม project name + price
 * ทำงานควบคู่กับ Global Pixel ใน layout.tsx ได้เลย
 */
export default function ProjectPixel({
  pixelId,
  projectName,
  priceMin,
}: {
  pixelId: string;
  projectName: string;
  priceMin: number;
}) {
  useEffect(() => {
    if (pixelId) trackVisit(pixelId, { content_name: projectName, value: priceMin });
  }, [pixelId, projectName, priceMin]);

  return null;
}
