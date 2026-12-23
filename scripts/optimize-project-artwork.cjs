const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const projects = require('../data/projects.json');
const cdn = 'https://czsvihsxgaucestokind.supabase.co/storage/v1/object/public/hero-images/';
const sources = {
  'the-celine-bang-chan': ['promo1.jpg', 'promo1.jpg', cdn + '1786698196150-4nylm9hf1n.jpg'],
  'wela-ramkhamhaeng': [cdn + '1793587239173-sfzzxue49.jpg', cdn + '1793587249697-nbatn0is9zs.jpg', cdn + '1786692925914-u7vzl04xabi.webp'],
};

async function build() {
  const manifest = {};
  for (const [slug, files] of Object.entries(sources)) {
    const root = '/images/projects/' + slug + '/';
    const out = root + 'optimized/';
    fs.mkdirSync('public' + out, { recursive: true });
    for (const [index, file] of files.entries()) {
      const url = file.startsWith(cdn) ? file : root + file;
      if (manifest[url]) continue;
      let input = 'public' + url;
      if (file.startsWith(cdn)) {
        const res = await fetch(file);
        if (!res.ok) throw Error(file + ' ' + res.status);
        input = Buffer.from(await res.arrayBuffer());
      }
      const {width, height} = await sharp(input).metadata();
      const base = out + path.parse(file).name;
      const info = await sharp(input).resize({width:index === 2 ? 1440 : width, withoutEnlargement:true})
        .webp({quality:index === 2 ? 85 : 90, smartSubsample:true}).toFile('public' + base + '.webp');
      const variants = [];
      if (index === 0) await sharp(input).resize(96).webp().toFile('public' + base + '-blur.webp');
      if (index < 2) {
        const sizes = files[1] === file ? [736,1080,1440,width] : [1600,1920,2560,width];
        for (const size of new Set(sizes.filter(w => w <= width))) {
          const src = base + '-' + size + '.avif';
          const result = await sharp(input).resize(size).avif({quality:62, effort:6, chromaSubsampling:'4:4:4'}).toFile('public' + src);
          variants.push(src + ' ' + size + 'w');
          console.log(src, result.size);
        }
      }
      console.log(slug, index, width, height, Buffer.isBuffer(input) ? input.length : fs.statSync(input).size, info.size);
      manifest[url] = {width,height, webp:base + '.webp', variants:variants.join(', ')};
    }
  }
  fs.writeFileSync('data/projectArtwork.json', JSON.stringify(manifest,null,2) + '\n');
  if (process.argv.includes('--hero-only')) return;
  for (const slug of Object.keys(sources)) {
    const gallery = projects.find(p => p.slug === slug).gallery;
    const urls = Object.values(gallery).flatMap(items => items.flatMap(item => item.images || item));
    for (const url of new Set(urls)) {
      const file = decodeURIComponent(url);
      for (const [type, width, quality] of [['thumb',320,76],['stage',1600,85]]) {
        const output = 'public' + file.replace('/gallery/', '/optimized/' + type + '/');
        fs.mkdirSync(path.dirname(output), {recursive:true});
        await sharp('public' + file).resize({width,withoutEnlargement:true}).webp({quality,smartSubsample:true}).toFile(output);
      }
    }
    console.log(slug, urls.length);
  }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
