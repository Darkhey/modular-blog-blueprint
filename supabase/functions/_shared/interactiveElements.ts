// Interactive article elements ("widgets") programmed by the article model.
// Pure TypeScript without Deno imports so the same rules are unit-tested from
// the app's test suite (src/lib/interactiveElements.test.ts).
//
// Storage contract (blog_posts.interactive_elements, jsonb):
//   tools: [{ id, title, summary, html, cta_route?, cta_label? }]
//   games: [{ id, title, summary, play, cta_route?, cta_label? }]
// The article HTML carries one <div data-interactive="id"></div> per element.
// The client renders `html` inside a sandboxed iframe without network access
// and `play` (pure data, see playModules.ts) with its own components.

import { normalizePlay, PLAY_TYPES, type PlayData, type PlayType } from "./playModules.ts";

export interface InteractiveElement {
  id: string;
  title: string;
  /** Plain-text description; also shown to crawlers and no-JavaScript visitors. */
  summary: string;
  /** Self-contained HTML fragment with inline <style>/<script>. */
  html: string;
  cta_route?: string | null;
  cta_label?: string | null;
}

/** Story or mini game of an article. */
export interface InteractivePlay {
  id: string;
  title: string;
  summary: string;
  play: PlayData;
  cta_route?: string | null;
  cta_label?: string | null;
}

export type BriefKind = "tool" | PlayType;

export interface InteractiveBrief {
  id: string;
  /** "tool" is programmed as a widget, everything else becomes a play module. */
  kind?: BriefKind;
  title: string;
  summary: string;
  brief: string;
  cta_route?: string | null;
  cta_label?: string | null;
}

/**
 * Default values widgets may pre-fill. Mirrors the "realistisch" scenario of
 * src/data/energyPrices2026.ts; a test fails when the two diverge.
 */
export const WIDGET_ASSUMPTIONS = {
  strom: 0.34,
  gas: 0.115,
  oel: 0.12,
  pellets: 0.085,
  fernwaerme: 0.14,
  wpStrom: 0.28,
  jaehrlicheSteigerung: 0.035,
  co2Preis2026: 65,
} as const;

export const MAX_WIDGET_CHARS = 24_000;
export const MAX_ELEMENTS_PER_ARTICLE = 2;

const PLACEHOLDER_RE = /<div\s+data-interactive\s*=\s*["']([a-z0-9-]+)["']\s*>\s*<\/div>/gi;

export function widgetId(input: unknown): string {
  return String(input ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";

export interface InteractiveNeeds {
  tool: boolean;
  play: boolean;
}

export const isPlayBrief = (b: InteractiveBrief) => !!b.kind && b.kind !== "tool";

/**
 * Normalises the briefs the article call returned: at most one tool and one
 * game, unique ids that do not clash with elements the article already has.
 */
export function normalizeBriefs(
  raw: unknown,
  allowedRoutes: string[],
  needs: InteractiveNeeds = { tool: true, play: true },
  usedIds: string[] = [],
): InteractiveBrief[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(usedIds);
  const open = { ...needs };
  const briefs: InteractiveBrief[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const id = widgetId(r.id);
    const title = text(r.title, 90);
    const summary = text(r.summary, 320);
    const brief = text(r.brief, 4000);
    if (!id || !title || !summary || !brief || seen.has(id)) continue;
    const kind: BriefKind = PLAY_TYPES.includes(r.kind as PlayType) ? (r.kind as PlayType) : "tool";
    const slot = kind === "tool" ? "tool" : "play";
    if (!open[slot]) continue;
    open[slot] = false;
    seen.add(id);
    const route = typeof r.cta_route === "string" && allowedRoutes.includes(r.cta_route) ? r.cta_route : null;
    briefs.push({ id, kind, title, summary, brief, cta_route: route, cta_label: route ? text(r.cta_label, 60) || null : null });
    if (briefs.length >= MAX_ELEMENTS_PER_ARTICLE) break;
  }
  return briefs;
}

/** JSON example for the "interactive_elements" field of the article prompts. */
export const INTERACTIVE_JSON_EXAMPLE =
  '{"id":"kurze-id","kind":"tool | story | myth | estimate | order","title":"Titel","summary":"Was Leser davon haben","brief":"Bauanleitung bzw. Drehbuch","cta_route":"/kostenrechner","cta_label":"Zum Kostenrechner"}';

/** Prompt block appended to the article prompts (create and refresh). */
export function interactivePromptBlock(needs: InteractiveNeeds = { tool: true, play: true }): string {
  const parts: string[] = [];
  if (needs.tool) {
    parts.push(
      `- GENAU EIN WERKZEUG ("kind":"tool"): Mini-Rechner mit Schiebereglern, Vorher/Nachher-Vergleich, Kostenverlauf als Diagramm oder Entscheidungshilfe. Platziere es bei dem Abschnitt, dessen Zahlen es greifbar macht. "brief" ist eine präzise Bauanleitung: Eingaben mit Standardwerten und Grenzen, Rechenformeln, Ausgaben, Darstellungsform.`,
    );
  }
  if (needs.play) {
    parts.push(
      `- GENAU EIN SPIEL, das Spaß macht. Wähle die Form, die am besten zum Thema passt:
  - "story": verzweigte Geschichte, in der Leser selbst entscheiden und die Folgen für Budget, Komfort o. Ä. erleben (ideal für Projekte mit Stolperfallen)
  - "myth": Mythos oder Wahrheit (ideal bei verbreiteten Irrtümern)
  - "estimate": Schätzduell mit Schieberegler (ideal bei überraschenden Zahlen)
  - "order": Schritte in die richtige Reihenfolge bringen (ideal bei eindeutigen Abläufen)
  Platziere es im letzten Drittel, vor dem Fazit. "brief" ist das Drehbuch: Figuren und Ausgangslage, Wendungen und Enden bzw. konkrete Fragen mit richtiger Lösung aus dem Artikel.`,
    );
  }
  return `
INTERAKTIVE ELEMENTE (Pflicht):
${parts.join("\n")}
- Jedes Element verwendet dieselben Zahlen wie der Artikeltext und hat einen neugierig machenden, konkreten Titel (nicht "Quiz" oder "Rechner").
- Setze an der passenden Stelle im HTML-Content (zwischen zwei Blöcken, nie innerhalb von <p>, <ul> oder <table>) genau diesen Platzhalter: <div data-interactive="ID"></div>
- Der Artikel muss auch ohne das Element vollständig verständlich bleiben.
- Felder je Element in "interactive_elements": ${INTERACTIVE_JSON_EXAMPLE} (cta_route optional, nur aus der Linkliste).
- Programmcode oder fertige Spieltexte schreibst du NICHT hier – sie entstehen in einem zweiten Schritt aus deinem "brief".`;
}

/** System prompt for the second call that programs the widgets. */
export function buildWidgetSystemPrompt(): string {
  const a = WIDGET_ASSUMPTIONS;
  return `Du bist ein erfahrener Frontend-Entwickler und programmierst interaktive Elemente für Ratgeber-Artikel der deutschen Seite "Sanieren & Sparen" (Zielgruppe: Hausbesitzer, viele am Handy).

TECHNISCHER RAHMEN (zwingend):
- Jedes Element ist ein eigenständiges HTML-Fragment: optional ein <style>, dann Markup, dann genau ein <script> mit reinem JavaScript. Kein <html>, <head>, <body>, <link>, <meta>, <iframe>, <form>.
- Es läuft isoliert in einem Sandbox-Rahmen OHNE Netzwerk: keine externen Skripte, Schriften, Bilder oder Bibliotheken, keine URLs, kein fetch, kein localStorage/sessionStorage/Cookies, kein alert/confirm/prompt, kein postMessage, kein location, keine Links (<a>).
- Diagramme zeichnest du selbst als Inline-SVG (oder Canvas), Icons als Inline-SVG oder Unicode.
- Die Höhe wird automatisch angepasst: kein festes height auf dem äußersten Element, kein eigenes Scrollen, kein position: fixed.
- Breite von 300 px bis 760 px sauber unterstützen (flexibel, mobil zuerst, Touch-Ziele mind. 44 px).
- Maximal ${MAX_WIDGET_CHARS - 6000} Zeichen pro Element. Kompakter, fehlerfreier Code; alle Variablen in einer IIFE kapseln.

VORHANDENES DESIGN (bereits geladen, bitte nutzen statt neu erfinden):
- CSS-Variablen: --primary, --primary-foreground, --primary-soft, --foreground, --muted, --muted-foreground, --border, --card, --accent, --warning, --danger, --radius.
- Basisstile für: button, button.secondary, input[type=number|text], select, input[type=range], label, table, .grid (2 Spalten, mobil 1), .field, .hint, .result (hervorgehobene Ergebnisbox), .result strong (große Zahl), .badge, .bar (Balkenhintergrund) und .bar > span (Füllung).
- Hintergrund ist transparent, Schrift ist die Systemschrift. Nutze die Variablen für alle Farben, damit helles und dunkles Design funktionieren.

INHALTLICHE REGELN:
- Deutsche Beschriftungen, Zahlen im deutschen Format (toLocaleString("de-DE")), Euro-Beträge gerundet.
- Ergebnisse sofort bei jeder Eingabe aktualisieren (input-Ereignisse), sinnvolle Standardwerte, Eingaben auf plausible Bereiche begrenzen, niemals NaN oder negative Unsinnswerte anzeigen.
- Barrierefrei: jedes Eingabefeld mit <label for>, Ergebnisbereich mit aria-live="polite", Bedienung per Tastatur, Diagramme mit role="img" und aria-label.
- Standardwerte für Energiepreise (Stand 2026, vom Nutzer änderbar machen, wenn sie ins Ergebnis einfließen): Strom ${a.strom} €/kWh, Gas ${a.gas} €/kWh, Heizöl ${a.oel} €/kWh, Pellets ${a.pellets} €/kWh, Fernwärme ${a.fernwaerme} €/kWh, Wärmepumpenstrom ${a.wpStrom} €/kWh, Preissteigerung ${(a.jaehrlicheSteigerung * 100).toFixed(1)} % pro Jahr, CO2-Preis ${a.co2Preis2026} €/t.
- Realistisch bleiben: Einsparungen typischerweise 20-40 %, Förderbeträge und Kosten nur so, wie sie im Artikel stehen. Keine erfundenen Programme, Garantien oder Versprechen.
- Unter jedem Ergebnis ein kurzer Hinweis (.hint), dass es sich um eine unverbindliche Schätzung handelt.

AUSGABEFORMAT (exakt, ohne weitere Erläuterungen, ohne Markdown-Codeblöcke):
===WIDGET id-des-elements===
<style>…</style>
<div>…</div>
<script>(function(){ … })();</script>
===END===`;
}

const plainArticle = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 30_000);

export function buildPlayUserPrompt(articleTitle: string, articleHtml: string, briefs: InteractiveBrief[]): string {
  return `Artikel: "${articleTitle}"

Artikeltext (einzige Quelle für Zahlen und Fachaussagen):
${plainArticle(articleHtml)}

Schreibe diese Module:
${briefs
  .map((b) => `- id: ${b.id}\n  type: ${b.kind}\n  Titel: ${b.title}\n  Zweck: ${b.summary}\n  Drehbuch: ${b.brief}`)
  .join("\n")}`;
}

export function buildWidgetUserPrompt(articleTitle: string, articleHtml: string, briefs: InteractiveBrief[]): string {
  const plain = plainArticle(articleHtml);
  return `Artikel: "${articleTitle}"

Artikeltext (Zahlen und Aussagen müssen dazu passen):
${plain}

Programmiere diese Elemente:
${briefs
  .map((b) => `- id: ${b.id}\n  Titel: ${b.title}\n  Zweck: ${b.summary}\n  Bauanleitung: ${b.brief}`)
  .join("\n")}

Titel und Zweck zeigt die Seite bereits über dem Element an – wiederhole sie nicht als Überschrift.`;
}

/** Parses the delimited widget response into id -> html. */
export function parseWidgetResponse(output: string): Map<string, string> {
  const result = new Map<string, string>();
  const re = /===WIDGET\s+([a-z0-9-]+)\s*===\s*([\s\S]*?)\s*===END===/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(output || "")) !== null) {
    const html = match[2].replace(/^```[a-z]*\s*/i, "").replace(/\s*```$/i, "").trim();
    result.set(match[1].toLowerCase(), html);
  }
  return result;
}

const FORBIDDEN: Array<[RegExp, string]> = [
  [/<script[^>]*\ssrc\s*=/i, "externes Skript"],
  [/<\s*(iframe|object|embed|link|meta|base|form|frame|html|head|body)\b/i, "unerlaubtes Tag"],
  [/\b(fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|sendBeacon|postMessage)\b/, "Netzwerk/Messaging"],
  [/\bimport\s*\(|\brequire\s*\(/, "dynamischer Import"],
  [/\blocation\b|window\s*\.\s*open|\bopener\b/, "Navigation"],
  [/\b(localStorage|sessionStorage|indexedDB)\b|document\s*\.\s*cookie/, "Speicherzugriff"],
  [/\beval\s*\(|new\s+Function\b/, "eval"],
  [/\b(alert|confirm|prompt)\s*\(/, "Dialog"],
  [/javascript\s*:/i, "javascript:-URL"],
  [/(?:https?:)?\/\/(?!www\.w3\.org\/)[a-z0-9.-]+\.[a-z]{2,}/i, "externe URL"],
  [/<a\s/i, "Link"],
];

/** Returns the reasons a widget must not be published (empty = ok). */
export function validateWidgetHtml(html: string): string[] {
  const issues: string[] = [];
  const code = html || "";
  if (code.length < 300) issues.push("zu kurz");
  if (code.length > MAX_WIDGET_CHARS) issues.push("zu lang");
  if (!/<script[\s>]/i.test(code) || !/<\/script>/i.test(code)) issues.push("kein Skript");
  if (!/<(input|select|button)\b/i.test(code)) issues.push("keine Bedienelemente");
  // Strip JS line comments' URLs are still URLs – be strict.
  for (const [pattern, label] of FORBIDDEN) if (pattern.test(code)) issues.push(label);
  return issues;
}

/**
 * Keeps only placeholders with a matching element and guarantees each element
 * has exactly one placeholder. Missing ones are inserted before the third <h2>
 * (tools) or before the last one (games).
 */
export function attachInteractiveElements<T extends { id: string; kind?: BriefKind; play?: unknown }>(
  contentHtml: string,
  elements: T[],
): { content: string; elements: T[] } {
  const ids = new Set(elements.map((e) => e.id));
  const placed = new Set<string>();
  let content = (contentHtml || "").replace(PLACEHOLDER_RE, (_m, rawId: string) => {
    const id = rawId.toLowerCase();
    if (!ids.has(id) || placed.has(id)) return "";
    placed.add(id);
    return `<div data-interactive="${id}"></div>`;
  });
  for (const el of elements) {
    if (placed.has(el.id)) continue;
    const marker = `<div data-interactive="${el.id}"></div>`;
    const isPlay = !!el.play || (!!el.kind && el.kind !== "tool");
    const target = isPlay ? (content.match(/<h2\b/gi) || []).length : 3;
    let count = 0;
    let inserted = false;
    content = content.replace(/<h2\b/gi, (m) => {
      count++;
      if (count === target && !inserted) {
        inserted = true;
        return `${marker}${m}`;
      }
      return m;
    });
    if (!inserted) content += marker;
    placed.add(el.id);
  }
  return { content, elements };
}

/** Stored entries: finished elements carry `html`, planned ones a `brief`. */
export type FinishedInteractive = InteractiveElement | InteractivePlay;
export type StoredInteractive = FinishedInteractive | InteractiveBrief;

export const isPlayElement = (e: unknown): e is InteractivePlay =>
  !!e && typeof e === "object" && !!(e as InteractivePlay).id && typeof (e as InteractivePlay).play === "object" && !!(e as InteractivePlay).play;

export const isFinished = (e: unknown): e is FinishedInteractive =>
  isPlayElement(e) ||
  (!!e && typeof e === "object" && typeof (e as InteractiveElement).html === "string" && !!(e as InteractiveElement).id);

/** Which element types an article still lacks. */
export function missingInteractive(stored: unknown): InteractiveNeeds {
  const finished = Array.isArray(stored) ? stored.filter(isFinished) : [];
  return { tool: !finished.some((e) => !isPlayElement(e)), play: !finished.some(isPlayElement) };
}

export const isPending = (e: unknown): e is InteractiveBrief =>
  !!e && typeof e === "object" && !isFinished(e) && typeof (e as InteractiveBrief).brief === "string";

/** Ids of placeholders present in the article HTML. */
export function placeholderIds(contentHtml: string): string[] {
  return [...(contentHtml || "").matchAll(PLACEHOLDER_RE)].map((m) => m[1].toLowerCase());
}

/** Combines briefs with the generated play data and drops everything unplayable. */
export function assemblePlays(
  briefs: InteractiveBrief[],
  modules: unknown,
): { elements: InteractivePlay[]; rejected: Array<{ id: string; issues: string[] }> } {
  const elements: InteractivePlay[] = [];
  const rejected: Array<{ id: string; issues: string[] }> = [];
  const byId = modules && typeof modules === "object" ? (modules as Record<string, unknown>) : {};
  for (const brief of briefs) {
    const { play, issues } = normalizePlay(byId[brief.id]);
    if (!play || play.type !== brief.kind) {
      rejected.push({ id: brief.id, issues: issues.length > 0 ? issues : ["falsche Modulart"] });
      continue;
    }
    elements.push({
      id: brief.id,
      title: brief.title,
      summary: brief.summary,
      play,
      cta_route: brief.cta_route ?? null,
      cta_label: brief.cta_label ?? null,
    });
  }
  return { elements, rejected };
}

/** Combines briefs with programmed code and drops everything that fails validation. */
export function assembleElements(
  briefs: InteractiveBrief[],
  code: Map<string, string>,
): { elements: InteractiveElement[]; rejected: Array<{ id: string; issues: string[] }> } {
  const elements: InteractiveElement[] = [];
  const rejected: Array<{ id: string; issues: string[] }> = [];
  for (const brief of briefs) {
    const html = code.get(brief.id);
    if (!html) {
      rejected.push({ id: brief.id, issues: ["kein Code geliefert"] });
      continue;
    }
    const issues = validateWidgetHtml(html);
    if (issues.length > 0) {
      rejected.push({ id: brief.id, issues });
      continue;
    }
    elements.push({
      id: brief.id,
      title: brief.title,
      summary: brief.summary,
      html,
      cta_route: brief.cta_route ?? null,
      cta_label: brief.cta_label ?? null,
    });
  }
  return { elements, rejected };
}
