// Run node scripts/optimize-hero.mjs after replacing the original WebPs.
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const slides = JSON.parse(await readFile('public/hero/slides.json', 'utf8'));
for (const variant of ['desktop', 'mobile']) {
  const dir = join('components/home/hero', variant);
  await mkdir(dir, { recursive: true });
  for (const { src, focus } of slides) {
    const source = sharp(join('public', src));
    const { width, height } = await source.metadata();
    const mobile = variant === 'mobile';
    if (mobile) {
      // Keep the same focal point as object-position, with room for parallax.
      const crop = Math.min(width, Math.round(height * 1.1));
      const left = Math.round((width - crop) * parseFloat(focus) / 100);
      source.extract({ left, top: 0, width: crop, height });
    }
    const out = await source.resize(mobile ? { height: 1360, withoutEnlargement: true } : { width: 2048, withoutEnlargement: true })
      .webp({ quality: mobile ? 76 : 80, effort: 5, smartSubsample: true })
      .toFile(join(dir, basename(src)));
    console.log(variant, src, out.width, out.height, out.size);
  }
}
