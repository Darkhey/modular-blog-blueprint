import { readFileSync } from 'fs';
import { describe, expect, it, vi } from 'vitest';
import * as central from '../data/energyPrices2026';
import { buildInsertRow, buildSystemPrompt } from '../../supabase/functions/_shared/blogPrompt';
import {
  ALLOWED_ROUTES,
  depthIssues,
  losesContent,
  sanitizeInternalLinks,
  wordCount,
} from '../../supabase/functions/_shared/contentStructure';
import {
  assemblePlays,
  attachInteractiveElements,
  interactivePromptBlock,
  missingInteractive,
  normalizeBriefs,
} from '../../supabase/functions/_shared/interactiveElements';
import { keepAliveJson } from '../../supabase/functions/_shared/keepAlive';
import { SITE_FACTS } from '../../supabase/functions/_shared/siteFacts';
import { playModules } from '../data/playModules';
import { finishedElements, isPlayElement, staticInteractiveFallback } from './interactiveElements';

const words = (n: number) => Array.from({ length: n }, () => 'Wort').join(' ');
const brief = (id: string, kind?: string) => ({ id, kind, title: `Titel ${id}`, summary: 'Zweck', brief: 'Drehbuch' });
const myth = playModules.find((m) => m.play.type === 'myth')!.play;

describe('article generation', () => {
  it('uses the same facts as the calculators', () => {
    const s = central.PRICE_SCENARIOS[central.DEFAULT_SCENARIO];
    expect(s).toMatchObject(SITE_FACTS.prices);
    expect(central.CO2_FACTORS).toMatchObject(SITE_FACTS.co2);
    expect(central.CO2_PRICE_PATH[2026].expected).toBe(SITE_FACTS.co2Price[2026]);
    expect(central.CO2_PRICE_PATH[2030].expected).toBe(SITE_FACTS.co2Price[2030]);
    expect(central.BEG_2026).toMatchObject(SITE_FACTS.beg);
    expect(central.GEG_2026_U_WERTE).toEqual(SITE_FACTS.uValues);
    expect(central.HANDWERKERPREISE_2026).toMatchObject(SITE_FACTS.trades);
    const { einspeiseverguetungBis10kwp, ...solar } = SITE_FACTS.solar;
    expect(central.SOLAR_2026).toMatchObject(solar);
    expect(central.SOLAR_2026.einspeiseverguetungCtKwh.bis10kwp).toBe(einspeiseverguetungBis10kwp);
  });

  it('only allows links to routes that exist', () => {
    const app = readFileSync('src/App.tsx', 'utf-8');
    const routes = new Set([...app.matchAll(/<Route path="([^"]+)" element=\{<(?!Navigate)/g)].map((m) => m[1]));
    expect(ALLOWED_ROUTES.filter((r) => !routes.has(r))).toEqual([]);
    expect(sanitizeInternalLinks('<a href="/foerdermittel/regional">x</a><a href="/nix">y</a>', new Set())).toBe(
      '<a href="/foerdermittel/regional">x</a>y',
    );
  });

  it('puts date, facts, depth and length into the prompt', () => {
    const prompt = buildSystemPrompt({ topicName: 'Dach', minWords: 1234, now: new Date('2027-01-05T10:00:00Z') });
    for (const part of ['5. Januar 2027', '130–260 €/m²', 'Praxisbeispiel', '1234 Wörter', '"kind"']) expect(prompt).toContain(part);
    expect(prompt).not.toContain('undefined');
  });

  it('reports missing depth without counting words across tags as one', () => {
    expect(wordCount('<p>eins</p><p>zwei</p>')).toBe(2);
    expect(depthIssues({ content: `<p>${words(300)}</p>` }).length).toBe(4);
    const rich = `<p>Beispiel ${words(1600)}</p><table><tr><td>1</td></tr></table><a href="/rechner">a</a><a href="/blog">b</a>`;
    expect(depthIssues({ content: rich })).toEqual([]);
    expect(losesContent(`<p>${words(1000)}</p>`, `<p>${words(800)}</p>`)).toBe(true);
    expect(losesContent(`<p>${words(1000)}</p>`, `<p>${words(900)}</p>`)).toBe(false);
  });

  it('plans at most one tool and one game', () => {
    const raw = [brief('a', 'tool'), brief('b', 'tool'), brief('c', 'story'), brief('d', 'myth'), brief('e', 'quatsch')];
    expect(normalizeBriefs(raw, []).map((b) => b.id)).toEqual(['a', 'c']);
    expect(normalizeBriefs(raw, [], { tool: false, play: true }, ['c']).map((b) => b.id)).toEqual(['d']);
  });

  it('asks only for the element types an article still lacks', () => {
    const tool = { id: 'a', title: 'A', summary: 's', html: '<div></div>' };
    expect(missingInteractive([tool])).toEqual({ tool: false, play: true });
    expect(missingInteractive(null)).toEqual({ tool: true, play: true });
    expect(interactivePromptBlock({ tool: false, play: true })).not.toContain('GENAU EIN WERKZEUG');
  });

  it('turns planned games into rendered ones and drops unplayable modules', () => {
    const briefs = normalizeBriefs([brief('spiel', 'myth')], []);
    const { elements } = assemblePlays(briefs, { spiel: myth });
    const { content } = attachInteractiveElements('<h2>1</h2><h2>2</h2><h2>3</h2><h2>Fazit</h2>', elements);
    expect(content).toBe('<h2>1</h2><h2>2</h2><h2>3</h2><div data-interactive="spiel"></div><h2>Fazit</h2>');
    expect(finishedElements(elements).every(isPlayElement)).toBe(true);
    expect(staticInteractiveFallback(content, elements)).toContain('Mythos.');
    expect(assemblePlays(briefs, { spiel: { ...myth, type: 'order' } }).rejected).toHaveLength(1);
    expect(assemblePlays(briefs, null).rejected).toHaveLength(1);
  });

  it('stores planned elements with the new article', () => {
    const row = buildInsertRow(
      { title: 'Titel', content: '<h2>A</h2><p>x</p>', interactive_elements: [brief('t', 'tool'), brief('s', 'story')] },
      { categoryId: null, authorId: null, topicName: 'Dach', topicColor: '#000', status: 'draft' },
    );
    expect(row.interactive_elements?.map((b) => b.kind)).toEqual(['tool', 'story']);
    expect(row.content.match(/data-interactive/g)).toHaveLength(2);
  });

  it('keeps long requests alive and still returns valid JSON', async () => {
    vi.useFakeTimers();
    let finish!: (v: Record<string, unknown>) => void;
    const response = keepAliveJson(new Promise((r) => (finish = r)), {}, 1000);
    const body = response.text();
    await vi.advanceTimersByTimeAsync(3500);
    finish({ success: true, title: 'Ü' });
    vi.useRealTimers();
    const raw = await body;
    expect(raw.length - raw.trimStart().length).toBe(4);
    expect(JSON.parse(raw)).toEqual({ success: true, title: 'Ü' });
    expect(await keepAliveJson(Promise.reject(new Error('kaputt')), {}).json()).toEqual({ success: false, error: 'kaputt' });
  });
});
