const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const slug = 'elysium-phahol-59';
const root = 'public/images/projects/' + slug;
const gallery = require('../data/projects.json').find(p => p.slug === slug).gallery;

async function convert(input, output, width, quality) {
  const file = path.join(root, 'optimized', output);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality, smartSubsample: true }).toFile(file);
}

async function build() {
  for (const [id, width] of [['1797234324405-lgtjmss8d4s', 941], ['1797234791357-ym47vfh269', 1935]]) {
    const response = await fetch('https://czsvihsxgaucestokind.supabase.co/storage/v1/object/public/hero-images/' + id + '.png');
    if (!response.ok) throw Error(response.statusText);
    const original = Buffer.from(await response.arrayBuffer());
    await convert(original, id + '.webp', width, 89);
    if (width === 941) {
      for (const size of [736, width]) {
        await sharp(original).resize(size).avif({ quality: 60, effort: 6, chromaSubsampling: '4:4:4' })
          .toFile(path.join(root, 'optimized', id + (size === width ? '' : '-' + size) + '.avif'));
      }
    }
  }
  const urls = Object.values(gallery).flatMap(items => items.flatMap(item => item.images || item));
  for (const url of new Set(urls)) {
    const file = decodeURIComponent(url).split('/gallery/')[1];
    await convert('public' + decodeURIComponent(url), 'thumb/' + file, 320, 76);
    await convert('public' + decodeURIComponent(url), 'stage/' + file, 1600, 84);
  }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
