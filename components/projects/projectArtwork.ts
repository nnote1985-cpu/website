import assets from '@/data/projectArtwork.json';

export function usesProjectMedia(slug?: string) {
  return slug === 'elysium-phahol-59' || slug === 'the-celine-bang-chan' || slug === 'wela-ramkhamhaeng';
}

// A new CMS upload must bypass the generated versions for the previous campaign.
export function artwork(url?: string) {
  return url && Object.hasOwn(assets, url) ? assets[url as keyof typeof assets] : undefined;
}
