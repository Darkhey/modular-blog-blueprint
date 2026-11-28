import previewAsset from '../assets/og-preview.mp4.asset.json';

// One registry for browser metadata and crawler-readable published HTML.
const previews = new Map([
  ['in-eigener-sache-handwerker-online-erkennen', {
    url: new URL(previewAsset.url, 'https://modular-blog-blueprint.lovable.app').href,
    type: 'video/mp4',
    width: 1200,
    height: 630,
  }],
]);

export function getArticleLinkPreview(slug: string) {
  return previews.get(slug);
}