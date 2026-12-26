import { beforeEach, describe, expect, it, vi } from 'vitest';
import { playModules } from '../../../src/data/playModules';

const generateText = vi.hoisted(() => vi.fn());
vi.mock('./claude.ts', () => ({ generateText }));
import { programInteractiveElements } from './interactiveStep';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- minimal database stand-in
type Row = Record<string, any>;

const myth = playModules.find((m) => m.play.type === 'myth')!.play;
const widget = `<div><label for="a">Fläche</label><input id="a" type="range"><p id="o" aria-live="polite"></p></div><script>(function(){var a=document.getElementById('a');a.addEventListener('input',function(){document.getElementById('o').textContent=a.value})})();</script>`.replace('</div>', `<p>${'Mehr Fläche kostet mehr. '.repeat(20)}</p></div>`);
const tool = { id: 'rechner', kind: 'tool', title: 'R', summary: 's', brief: 'b' };
const game = { id: 'spiel', kind: 'myth', title: 'S', summary: 's', brief: 'b' };

function database(interactive_elements: unknown) {
  const post = { id: 1, slug: 'a', title: 'T', content: '<h2>1</h2><h2>2</h2>', interactive_elements };
  const updates: Array<Row> = [];
  const query: Row = {
    select: () => query, not: () => query, order: () => query, limit: () => query,
    eq: () => Promise.resolve({ data: [post], error: null }),
  };
  const client = {
    from: () => ({ ...query, update: (u: Row) => (updates.push(u), { eq: async () => ({ error: null }) }) }),
  };
  return { client, updates };
}
const isTool = (system: string) => system.includes('Frontend-Entwickler');
const plays = (value: unknown) => JSON.stringify({ modules: { spiel: value } });

describe('second generation step', () => {
  beforeEach(() => {
    generateText.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('finishes tool and game of an article', async () => {
    generateText.mockImplementation(async (s: string) => (isTool(s) ? `===WIDGET rechner===\n${widget}\n===END===` : plays(myth)));
    const { client, updates } = database([tool, game]);
    expect(await programInteractiveElements(client, 'a')).toMatchObject({ programmed: 2, rejected: [] });
    expect(updates[0].interactive_elements.map((e: Row) => !!(e.html || e.play))).toEqual([true, true]);
  });

  it('retries a rejected game once with the reasons', async () => {
    generateText.mockResolvedValueOnce(plays({ type: 'myth', items: [] })).mockResolvedValueOnce(plays(myth));
    const { client } = database([game]);
    expect(await programInteractiveElements(client, 'a')).toMatchObject({ programmed: 1, rejected: [] });
    expect(generateText.mock.calls[1][1]).toContain('4 bis 10 Aussagen nötig');
  });

  it('keeps the game when the tool fails', async () => {
    generateText.mockImplementation(async (s: string) => {
      if (isTool(s)) throw new Error('Gateway');
      return plays(myth);
    });
    const { client, updates } = database([tool, game]);
    expect(await programInteractiveElements(client, 'a')).toMatchObject({ programmed: 1 });
    expect(updates[0].content).not.toContain('rechner');
  });

  it('cleans up the article and reports the error when nothing works', async () => {
    generateText.mockRejectedValue(new Error('Guthaben'));
    const { client, updates } = database([tool, game]);
    await expect(programInteractiveElements(client, 'a')).rejects.toThrow('Guthaben');
    expect(updates[0]).toEqual({ content: '<h2>1</h2><h2>2</h2>', interactive_elements: null });
  });
});
