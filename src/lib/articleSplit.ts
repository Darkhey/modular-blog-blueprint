/**
 * Splits article HTML for the in-article ad. Cuts before the <h2> closest to
 * the middle, so tables, lists and quotes containing paragraphs stay intact.
 * Returns an empty second part when there is no safe position.
 */
export function splitArticle(html: string): [string, string] {
  const middle = html.length / 2;
  const cuts = [...html.matchAll(/<h2[\s>]/gi)].map((m) => m.index ?? 0).filter((i) => i > 0);
  if (cuts.length === 0) return [html, ''];
  const cut = cuts.reduce((best, i) => (Math.abs(i - middle) < Math.abs(best - middle) ? i : best));
  return [html.slice(0, cut), html.slice(cut)];
}
