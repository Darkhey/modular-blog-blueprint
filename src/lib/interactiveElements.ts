// Client-side handling of interactive article elements: AI-programmed tools
// (html) and data-only stories and mini games (play).
// The code of a tool never runs in the page itself: it is rendered in a
// sandboxed iframe (no same-origin access, no network) built by
// buildWidgetDocument(). Generation rules live in
// supabase/functions/_shared/interactiveElements.ts.

import { normalizePlay, playStaticHtml, type PlayData } from '../../supabase/functions/_shared/playModules';

interface ElementBase {
  id: string;
  title: string;
  summary: string;
  cta_route?: string | null;
  cta_label?: string | null;
}
export interface InteractiveElementData extends ElementBase {
  html: string;
}
export interface PlayElementData extends ElementBase {
  play: PlayData;
}
export type ArticleElement = InteractiveElementData | PlayElementData;

export const isPlayElement = (e: ArticleElement): e is PlayElementData => 'play' in e;

export const WIDGET_HEIGHT_MESSAGE = 'sus-widget-height';
export const WIDGET_ERROR_MESSAGE = 'sus-widget-error';
const MAX_WIDGET_CHARS = 24_000;

const PLACEHOLDER = /<div\s+data-interactive\s*=\s*["']([a-z0-9-]+)["']\s*>\s*<\/div>/gi;

/** Only finished, plausibly sized elements are rendered; planned ones are skipped. */
export function finishedElements(raw: unknown): ArticleElement[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((e): ArticleElement[] => {
    if (!e || typeof e !== 'object') return [];
    if (typeof e.id !== 'string' || typeof e.title !== 'string' || typeof e.summary !== 'string') return [];
    if (e.play) {
      const { play } = normalizePlay(e.play);
      return play ? [{ ...e, play }] : [];
    }
    return typeof e.html === 'string' && e.html.length > 0 && e.html.length <= MAX_WIDGET_CHARS ? [e] : [];
  });
}

export type ContentSegment =
  | { type: 'html'; html: string }
  | { type: 'interactive'; element: ArticleElement };

/** Splits article HTML at the placeholders; unknown placeholders disappear. */
export function splitByPlaceholders(html: string, elements: ArticleElement[]): ContentSegment[] {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const segments: ContentSegment[] = [];
  let last = 0;
  for (const match of (html || '').matchAll(PLACEHOLDER)) {
    const before = html.slice(last, match.index);
    if (before.trim()) segments.push({ type: 'html', html: before });
    const element = byId.get(match[1].toLowerCase());
    if (element) segments.push({ type: 'interactive', element });
    last = (match.index ?? 0) + match[0].length;
  }
  const rest = (html || '').slice(last);
  if (rest.trim()) segments.push({ type: 'html', html: rest });
  return segments;
}

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Text shown instead of the element for crawlers and visitors without JavaScript. */
export function staticInteractiveFallback(html: string, raw: unknown): string {
  const byId = new Map(finishedElements(raw).map((e) => [e.id, e]));
  return (html || '').replace(PLACEHOLDER, (_m, id: string) => {
    const element = byId.get(id.toLowerCase());
    return element
      ? `<p><strong>Interaktiv: ${escapeText(element.title)}</strong> – ${escapeText(element.summary)}</p>${isPlayElement(element) ? playStaticHtml(element.play) : ''}`
      : '';
  });
}

const THEME = {
  light:
    '--primary:hsl(160 84% 28%);--primary-foreground:#fff;--primary-soft:hsl(160 60% 94%);--foreground:hsl(160 10% 10%);--muted:hsl(160 15% 95%);--muted-foreground:hsl(160 10% 38%);--border:hsl(160 15% 86%);--card:#fff;--accent:hsl(170 75% 36%);--warning:hsl(35 90% 42%);--danger:hsl(0 72% 45%);',
  dark:
    '--primary:hsl(160 70% 45%);--primary-foreground:hsl(160 15% 6%);--primary-soft:hsl(160 40% 14%);--foreground:hsl(160 10% 95%);--muted:hsl(160 20% 14%);--muted-foreground:hsl(160 10% 68%);--border:hsl(160 20% 22%);--card:hsl(160 15% 10%);--accent:hsl(170 70% 50%);--warning:hsl(38 90% 58%);--danger:hsl(0 80% 66%);',
};

const BASE_CSS = `
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:transparent}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:16px;line-height:1.5;color:var(--foreground);padding:2px;overflow:hidden;-webkit-text-size-adjust:100%}
h3,h4,p{margin:0 0 .6em}
label{display:block;font-weight:600;font-size:.92em;margin-bottom:4px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:480px){.grid{grid-template-columns:1fr}}
.field{min-width:0}
input[type=number],input[type=text],select{width:100%;min-height:44px;padding:8px 12px;font:inherit;color:var(--foreground);background:var(--card);border:1px solid var(--border);border-radius:calc(var(--radius) - 2px)}
input[type=range]{width:100%;min-height:44px;accent-color:var(--primary)}
input[type=checkbox],input[type=radio]{width:20px;height:20px;accent-color:var(--primary)}
:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
button{min-height:44px;padding:8px 16px;font:inherit;font-weight:600;color:var(--primary-foreground);background:var(--primary);border:1px solid transparent;border-radius:calc(var(--radius) - 2px);cursor:pointer}
button.secondary{color:var(--foreground);background:var(--card);border-color:var(--border)}
button:disabled{opacity:.5;cursor:not-allowed}
table{width:100%;border-collapse:collapse;font-size:.95em}
th,td{text-align:left;padding:8px;border-bottom:1px solid var(--border)}
.hint{font-size:.85em;color:var(--muted-foreground)}
.result{margin-top:14px;padding:14px 16px;background:var(--primary-soft);border:1px solid var(--border);border-radius:var(--radius)}
.result strong{display:block;font-size:1.6em;line-height:1.2;color:var(--primary)}
.badge{display:inline-block;padding:2px 10px;font-size:.8em;font-weight:600;color:var(--primary);background:var(--primary-soft);border-radius:999px}
.bar{height:12px;background:var(--muted);border-radius:999px;overflow:hidden}
.bar>span{display:block;height:100%;background:var(--primary);border-radius:999px;transition:width .25s}
svg{max-width:100%}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;

// Runs before the element's own code: reports errors and the content height.
const HOST_SCRIPT = `(function(){var p=window.parent;function h(){p.postMessage({type:'${WIDGET_HEIGHT_MESSAGE}',height:Math.ceil(document.documentElement.getBoundingClientRect().height)},'*')}window.addEventListener('error',function(){p.postMessage({type:'${WIDGET_ERROR_MESSAGE}'},'*')});window.addEventListener('load',function(){h();if(window.ResizeObserver)new ResizeObserver(h).observe(document.body)});})();`;

/** Complete document for the sandboxed iframe (srcdoc). */
export function buildWidgetDocument(element: InteractiveElementData, dark = false): string {
  const csp =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeText(element.title)}</title><style>:root{${dark ? THEME.dark : THEME.light}--radius:12px;color-scheme:${dark ? 'dark' : 'light'}}${BASE_CSS}</style><script>${HOST_SCRIPT}</script></head><body>${element.html}</body></html>`;
}
