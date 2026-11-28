import { describe, expect, it } from 'vitest';
import { getArticleLinkPreview } from './articleLinkPreviews';

describe('article link preview selection', () => {
  it('selects the 1200 × 630 MP4 for the new personal article', () => {
    const preview = getArticleLinkPreview('in-eigener-sache-handwerker-online-erkennen');
    expect(preview?.width).toBe(1200);
    expect(preview?.height).toBe(630);
    expect(preview?.type).toBe('video/mp4');
    expect(preview?.url).toMatch(/^https:\/\/modular-blog-blueprint\.lovable\.app\/__l5e\/assets-v1\/.+\/og-preview\.mp4$/);
  });

  it('does not select that video for another article or the homepage', () => {
    expect(getArticleLinkPreview('thermofloc-zellulosedaemmung-technik-einsatzbereiche')).toBeUndefined();
    expect(getArticleLinkPreview('')).toBeUndefined();
  });
});