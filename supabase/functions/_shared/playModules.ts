// Playable article modules (stories and mini games) as pure data.
// The article model only delivers JSON; the site renders it with its own
// components (src/components/play). No generated code is involved, so modules
// are accessible, on-brand and indexable. Used by the edge functions, the
// client and the static prerendering – keep it free of Deno and DOM APIs.

export type PlayType = "story" | "myth" | "estimate" | "order";
export const PLAY_TYPES: PlayType[] = ["story", "myth", "estimate", "order"];

export interface StoryMeter {
  id: string;
  label: string;
  unit: "€" | "%" | "Punkte";
  start: number;
  /** Which direction is good for the player. */
  better: "high" | "low";
}
export interface StoryChoice {
  label: string;
  /** Immediate consequence, shown before the next scene. */
  feedback: string;
  effects: Record<string, number>;
  next: string;
}
export interface StoryScene {
  id: string;
  title: string;
  text: string;
  /** Empty for endings. */
  choices: StoryChoice[];
  /** Only for endings. */
  rating?: "gut" | "mittel" | "schwach";
}
export interface StoryPlay {
  type: "story";
  meters: StoryMeter[];
  start: string;
  scenes: StoryScene[];
}
export interface MythPlay {
  type: "myth";
  items: Array<{ statement: string; answer: boolean; explanation: string }>;
}
export interface EstimatePlay {
  type: "estimate";
  items: Array<{
    question: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    answer: number;
    explanation: string;
  }>;
}
export interface OrderPlay {
  type: "order";
  question: string;
  /** In the correct order; the site shuffles them. */
  items: Array<{ label: string; reason: string }>;
}
export type PlayData = StoryPlay | MythPlay | EstimatePlay | OrderPlay;

const LIMITS = {
  scenes: [4, 14],
  choices: [2, 3],
  myth: [4, 10],
  estimate: [3, 8],
  order: [4, 7],
} as const;

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";
const id = (value: unknown): string =>
  String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value.filter(isRecord) : []);
const inRange = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;

type Result<T> = { play: T | null; issues: string[] };

function normalizeStory(raw: Record<string, unknown>): Result<StoryPlay> {
  const issues: string[] = [];
  const meters: StoryMeter[] = list(raw.meters).map((m) => ({
    id: id(m.id),
    label: text(m.label, 40),
    unit: m.unit === "€" || m.unit === "%" ? m.unit : "Punkte",
    start: typeof m.start === "number" && Number.isFinite(m.start) ? m.start : NaN,
    better: m.better === "low" ? "low" : "high",
  }));
  const meterIds = new Set(meters.map((m) => m.id));
  if (meters.length < 1 || meters.length > 3) issues.push("1 bis 3 Anzeigen (meters) nötig");
  if (meterIds.size !== meters.length || meters.some((m) => !m.id || !m.label || Number.isNaN(m.start))) {
    issues.push("Anzeigen brauchen eindeutige id, label und Startwert");
  }

  const scenes: StoryScene[] = list(raw.scenes).map((s) => {
    const choices = list(s.choices).map((c) => {
      const effects: Record<string, number> = {};
      if (isRecord(c.effects)) {
        for (const [key, value] of Object.entries(c.effects)) {
          const meter = id(key);
          if (!meterIds.has(meter)) issues.push(`Unbekannte Anzeige "${key}"`);
          else if (typeof value === "number" && Number.isFinite(value)) effects[meter] = value;
          else issues.push(`Wirkung "${key}" ist keine Zahl`);
        }
      }
      return { label: text(c.label, 160), feedback: text(c.feedback, 400), effects, next: id(c.next) };
    });
    const scene: StoryScene = { id: id(s.id), title: text(s.title, 90), text: text(s.text, 900), choices };
    if (choices.length === 0) {
      scene.rating = s.rating === "gut" || s.rating === "schwach" ? s.rating : "mittel";
    }
    return scene;
  });
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const start = id(raw.start);

  if (!inRange(scenes.length, LIMITS.scenes)) issues.push(`${LIMITS.scenes.join(" bis ")} Szenen nötig`);
  if (byId.size !== scenes.length) issues.push("Szenen-ids sind nicht eindeutig");
  if (!byId.get(start)?.choices.length) issues.push("Startszene fehlt oder hat keine Entscheidungen");
  if (scenes.filter((s) => s.choices.length === 0).length < 2) issues.push("Mindestens zwei verschiedene Enden nötig");
  for (const s of scenes) {
    if (!s.id || !s.title || !s.text) issues.push(`Szene "${s.id}" ist unvollständig`);
    if (s.choices.length > 0 && !inRange(s.choices.length, LIMITS.choices)) {
      issues.push(`Szene "${s.id}" braucht 2 bis 3 Entscheidungen`);
    }
    for (const c of s.choices) {
      if (!c.label || !c.feedback) issues.push(`Entscheidung in "${s.id}" ist unvollständig`);
      if (!byId.has(c.next)) issues.push(`Szene "${s.id}" verweist auf unbekannte Szene "${c.next}"`);
    }
  }

  // Every scene must be reachable, and the story must always come to an end.
  const done = new Set<string>();
  const path = new Set<string>();
  let loop = false;
  const visit = (sceneId: string) => {
    if (path.has(sceneId)) {
      loop = true;
      return;
    }
    if (done.has(sceneId)) return;
    path.add(sceneId);
    for (const c of byId.get(sceneId)?.choices ?? []) visit(c.next);
    path.delete(sceneId);
    done.add(sceneId);
  };
  visit(start);
  if (loop) issues.push("Die Geschichte enthält eine Schleife");
  for (const s of scenes) if (!done.has(s.id)) issues.push(`Szene "${s.id}" ist nicht erreichbar`);

  return { play: { type: "story", meters, start, scenes }, issues };
}

function normalizeMyth(raw: Record<string, unknown>): Result<MythPlay> {
  const issues: string[] = [];
  const items = list(raw.items).map((i) => {
    if (typeof i.answer !== "boolean") issues.push("answer muss true oder false sein");
    return { statement: text(i.statement, 240), answer: i.answer === true, explanation: text(i.explanation, 500) };
  });
  if (!inRange(items.length, LIMITS.myth)) issues.push(`${LIMITS.myth.join(" bis ")} Aussagen nötig`);
  if (items.some((i) => !i.statement || !i.explanation)) issues.push("Aussage oder Erklärung fehlt");
  if (new Set(items.map((i) => i.answer)).size < 2) issues.push("Wahre und falsche Aussagen mischen");
  return { play: { type: "myth", items }, issues };
}

function normalizeEstimate(raw: Record<string, unknown>): Result<EstimatePlay> {
  const issues: string[] = [];
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
  const items = list(raw.items).map((i) => ({
    question: text(i.question, 240),
    unit: text(i.unit, 20),
    min: num(i.min),
    max: num(i.max),
    step: num(i.step),
    answer: num(i.answer),
    explanation: text(i.explanation, 500),
  }));
  if (!inRange(items.length, LIMITS.estimate)) issues.push(`${LIMITS.estimate.join(" bis ")} Schätzfragen nötig`);
  for (const i of items) {
    if (!i.question || !i.explanation || !i.unit) issues.push("Schätzfrage ist unvollständig");
    const valid = i.min < i.max && i.step > 0 && i.step <= (i.max - i.min) / 5;
    if (!valid || !(i.answer > i.min && i.answer < i.max)) {
      issues.push(`Wertebereich passt nicht: "${i.question}"`);
    }
  }
  return { play: { type: "estimate", items }, issues };
}

function normalizeOrder(raw: Record<string, unknown>): Result<OrderPlay> {
  const issues: string[] = [];
  const question = text(raw.question, 240);
  const items = list(raw.items).map((i) => ({ label: text(i.label, 140), reason: text(i.reason, 400) }));
  if (!question) issues.push("Frage fehlt");
  if (!inRange(items.length, LIMITS.order)) issues.push(`${LIMITS.order.join(" bis ")} Schritte nötig`);
  if (items.some((i) => !i.label || !i.reason)) issues.push("Schritt oder Begründung fehlt");
  if (new Set(items.map((i) => i.label)).size !== items.length) issues.push("Schritte sind nicht eindeutig");
  return { play: { type: "order", question, items }, issues };
}

/** Cleans a module and returns `play: null` with reasons when it is not playable. */
export function normalizePlay(raw: unknown): { play: PlayData | null; issues: string[] } {
  if (!isRecord(raw)) return { play: null, issues: ["kein Objekt"] };
  const result: Result<PlayData> =
    raw.type === "story"
      ? normalizeStory(raw)
      : raw.type === "myth"
        ? normalizeMyth(raw)
        : raw.type === "estimate"
          ? normalizeEstimate(raw)
          : raw.type === "order"
            ? normalizeOrder(raw)
            : { play: null, issues: ["unbekannter Typ"] };
  return result.issues.length > 0 ? { play: null, issues: [...new Set(result.issues)] } : result;
}

/** 0–3 points depending on how far a guess is off, relative to the slider range. */
export function estimatePoints(item: EstimatePlay["items"][number], guess: number): number {
  const off = Math.abs(guess - item.answer) / (item.max - item.min);
  return off <= 0.05 ? 3 : off <= 0.12 ? 2 : off <= 0.25 ? 1 : 0;
}

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const number = (value: number) => value.toLocaleString("de-DE");

/** Readable version for crawlers and visitors without JavaScript. */
export function playStaticHtml(play: PlayData): string {
  switch (play.type) {
    case "story": {
      const start = play.scenes.find((s) => s.id === play.start)!;
      return `<p>${escape(start.text)}</p><ul>${start.choices.map((c) => `<li>${escape(c.label)}</li>`).join("")}</ul>`;
    }
    case "myth":
      return `<ul>${play.items
        .map((i) => `<li><strong>${escape(i.statement)}</strong> ${i.answer ? "Stimmt." : "Mythos."} ${escape(i.explanation)}</li>`)
        .join("")}</ul>`;
    case "estimate":
      return `<ul>${play.items
        .map((i) => `<li><strong>${escape(i.question)}</strong> ${number(i.answer)} ${escape(i.unit)}. ${escape(i.explanation)}</li>`)
        .join("")}</ul>`;
    case "order":
      return `<p>${escape(play.question)}</p><ol>${play.items
        .map((i) => `<li><strong>${escape(i.label)}</strong> – ${escape(i.reason)}</li>`)
        .join("")}</ol>`;
  }
}

/** System prompt for the call that writes the planned play modules of an article. */
export function buildPlaySystemPrompt(): string {
  return `Du bist Autor für kleine Spiele und interaktive Geschichten auf der deutschen Ratgeberseite "Sanieren & Sparen". Zielgruppe: Hausbesitzer, viele am Handy. Die Module sollen Spaß machen, überraschen und nebenbei etwas beibringen.

STIL
- Du-Ansprache, lebendig, trockener Humor, konkrete Situationen (Namen, Baujahr, Wetter, Handwerker). Keine Belehrung, keine Werbung.
- Nur reiner Text, kein HTML, kein Markdown, keine Links.
- Zahlen und Fachaussagen ausschließlich aus dem Artikeltext übernehmen. Steht etwas nicht im Artikel, formuliere es ohne Zahl.
- Falsche Antworten sollen plausibel klingen. Erklärungen sagen, WARUM es so ist (1-3 Sätze).

MODULARTEN (Feld "type")
1. "story" – verzweigte Geschichte mit echten Folgen:
{"type":"story","meters":[{"id":"budget","label":"Budget","unit":"€","start":40000,"better":"high"}],"start":"szene-1","scenes":[{"id":"szene-1","title":"...","text":"2-4 Sätze","choices":[{"label":"Entscheidung","feedback":"Was sofort passiert (1-2 Sätze)","effects":{"budget":-5000},"next":"szene-2"}]},{"id":"ende-gut","title":"...","text":"Auflösung mit Lerneffekt","choices":[],"rating":"gut"}]}
   - 6-10 Szenen, davon mindestens 3 Enden (rating: "gut", "mittel", "schwach"). Pro Szene 2-3 Entscheidungen, die alle vertretbar klingen.
   - 1-3 Anzeigen; unit ist "€", "%" oder "Punkte". Jede Szene muss erreichbar sein, Pfade laufen nie zurück (keine Schleifen).
2. "myth" – Mythos oder Wahrheit: {"type":"myth","items":[{"statement":"...","answer":false,"explanation":"..."}]} mit 5-8 Aussagen, wahr und falsch gemischt.
3. "estimate" – Schätzduell mit Schieberegler: {"type":"estimate","items":[{"question":"...","unit":"€","min":0,"max":50000,"step":500,"answer":18000,"explanation":"..."}]} mit 4-6 Fragen. Die Lösung liegt im Artikel, innerhalb des Bereichs und nicht genau in der Mitte.
4. "order" – richtige Reihenfolge: {"type":"order","question":"...","items":[{"label":"...","reason":"Warum an dieser Stelle"}]} mit 4-6 Schritten, bereits RICHTIG sortiert. Nur Abläufe, bei denen die Reihenfolge fachlich eindeutig ist.

Antworte AUSSCHLIESSLICH mit gültigem JSON: {"modules":{"id-des-elements":{"type":"...", ...}}}`;
}
