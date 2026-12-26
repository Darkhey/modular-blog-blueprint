import { describe, expect, it } from 'vitest';
import { lindenweg, playModules, suggestPlayModule } from '../data/playModules';
import { mockBlogPosts } from '../data/mockBlogPosts';
import {
  estimatePoints,
  normalizePlay,
  playStaticHtml,
  type StoryPlay,
} from '../../supabase/functions/_shared/playModules';
import { applyEffects, meterText } from './storyMeters';
import { shuffledOrder } from './shuffledOrder';
import { splitArticle } from './articleSplit';
import { safeArticleHtml, staticPlayHubBody } from './staticContent';

const story = () => structuredClone(playModules[0].play) as StoryPlay;

describe('play modules', () => {
  it.each(playModules.map((m) => [m.id, m] as const))('%s is playable and survives normalisation unchanged', (_id, m) => {
    const { play, issues } = normalizePlay(m.play);
    expect(issues).toEqual([]);
    expect(play).toEqual(m.play);
  });

  it('never overdraws the budget of the Lindenweg story', () => {
    const play = story();
    const budgets: number[] = [];
    const walk = (id: string, values: Record<string, number>) => {
      const scene = play.scenes.find((s) => s.id === id)!;
      if (scene.choices.length === 0) budgets.push(values.budget);
      scene.choices.forEach((c) => walk(c.next, applyEffects(play.meters, values, c.effects)));
    };
    walk(play.start, Object.fromEntries(play.meters.map((m) => [m.id, m.start])));
    expect(Math.min(...budgets)).toBeGreaterThanOrEqual(0);
  });

  it('derives the story costs from the central assumptions', () => {
    // 120 m² × 147,50 € = 17.700 €; 140 m² × 195 € = 27.300 €; heat pump 32.000 € with 50 % of 30.000 €
    expect(lindenweg).toMatchObject({
      dachMitPlan: 14160, dachOhnePlan: 15045, fassadeMitPlan: 21840, fassadeOhneAntrag: 27300, waermepumpe: 17000,
    });
  });

  it('rejects broken stories', () => {
    const loop = story();
    loop.scenes[1].choices[0].next = loop.start;
    expect(normalizePlay(loop).issues).toContain('Die Geschichte enthält eine Schleife');
    const dangling = story();
    dangling.scenes[0].choices[0].next = 'nirgendwo';
    expect(normalizePlay(dangling).play).toBeNull();
    const unknownMeter = story();
    unknownMeter.scenes[0].choices[0].effects = { laune: 5 };
    expect(normalizePlay(unknownMeter).play).toBeNull();
  });

  it.each([null, 'x', [], {}, { type: 'story' }, { type: 'myth', items: 'x' }, { type: 'estimate', items: [null] }, { type: 'order' }])(
    'rejects malformed input %#', (raw) => expect(normalizePlay(raw).play).toBeNull());

  it('strips markup from generated texts', () => {
    const items = Array.from({ length: 4 }, (_, i) => ({ statement: `<b>Satz ${i}</b>`, answer: i % 2 === 0, explanation: 'Weil <script>x</script> so.' }));
    const { play } = normalizePlay({ type: 'myth', items });
    expect(JSON.stringify(play)).not.toMatch(/[<>]/);
  });

  it('scores estimates by distance', () => {
    const item = { question: 'q', unit: '€', min: 0, max: 100, step: 1, answer: 40, explanation: 'e' };
    expect([40, 45, 52, 65, 66].map((g) => estimatePoints(item, g))).toEqual([3, 3, 2, 1, 0]);
  });

  it('never starts the order game solved', () => {
    expect(shuffledOrder(5, () => 0.999)).not.toEqual([0, 1, 2, 3, 4]);
    expect([...shuffledOrder(5)].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it('keeps points within bounds and formats money', () => {
    const [budget, komfort] = story().meters;
    expect(applyEffects([budget, komfort], { budget: 10, komfort: 95 }, { budget: -20, komfort: 20 })).toEqual({ budget: -10, komfort: 100 });
    expect(meterText(budget, 14160.4)).toBe('14.160 €');
  });

  it('offers readable text without JavaScript', () => {
    for (const m of playModules) {
      const html = playStaticHtml(m.play);
      expect(html.length).toBeGreaterThan(100);
      expect(safeArticleHtml(html)).toBe(html.replace(/&quot;/g, '"'));
      expect(staticPlayHubBody()).toContain(`id="${m.id}"`);
    }
  });

  it('suggests a game that fits the article', () => {
    expect(suggestPlayModule({ title: 'Wärmepumpe im Altbau' })?.id).toBe('heizung-kaputt');
    expect(suggestPlayModule({ title: 'KfW-Zuschuss sichern' })?.id).toBe('foerder-solar-mythen');
    expect(suggestPlayModule({ title: 'Was wir gelernt haben', topic: 'Fassade' })?.id).toBe('lindenweg');
    expect(suggestPlayModule({ title: 'Über uns', topic: 'In eigener Sache' })).toBeNull();
  });
});

describe('splitArticle', () => {
  it('only cuts before a main heading', () => {
    const html = '<p>a</p><h2>1</h2><table><tr><td><p>x</p></td><td><p>y</p></td></tr></table><h2>2</h2><p>b</p>';
    const [first, second] = splitArticle(html);
    expect(first + second).toBe(html);
    expect(second.startsWith('<h2>')).toBe(true);
    expect(splitArticle('<p>a</p><p>b</p>')).toEqual(['<p>a</p><p>b</p>', '']);
  });

  it('loses nothing in the existing articles', () => {
    for (const post of mockBlogPosts) expect(splitArticle(post.content).join('')).toBe(post.content);
  });
});
