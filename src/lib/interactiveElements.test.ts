import { describe, expect, it } from 'vitest';
import { PRICE_SCENARIOS, CO2_PRICE_PATH } from '../data/energyPrices2026';
import {
  assembleElements,
  attachInteractiveElements,
  normalizeBriefs,
  parseWidgetResponse,
  validateWidgetHtml,
  WIDGET_ASSUMPTIONS,
} from '../../supabase/functions/_shared/interactiveElements';
import { buildWidgetDocument, finishedElements, splitByPlaceholders, staticInteractiveFallback } from './interactiveElements';
import { safeArticleHtml } from './staticContent';

const validHtml = `<style>.x{color:var(--primary)}</style><div class="field"><label for="a">Fläche in m²</label><input id="a" type="range" min="20" max="200" value="80"><div class="result" aria-live="polite"><strong id="o"></strong></div><p class="hint">Unverbindliche Schätzung.</p></div><script>(function(){var a=document.getElementById('a'),o=document.getElementById('o');function r(){o.textContent=(a.value*50).toLocaleString('de-DE')+' €'}a.addEventListener('input',r);r();})();</script>`;
const element = { id: 'kosten', title: 'Kosten schätzen', summary: 'Fläche einstellen und Kosten sehen.', html: validHtml };

describe('interactive article elements', () => {
  it('uses the same default energy prices as the calculators', () => {
    const s = PRICE_SCENARIOS.realistisch;
    expect(WIDGET_ASSUMPTIONS).toEqual({
      strom: s.strom,
      gas: s.gas,
      oel: s.oel,
      pellets: s.pellets,
      fernwaerme: s.fernwaerme,
      wpStrom: s.wpStrom,
      jaehrlicheSteigerung: s.jaehrlicheSteigerung,
      co2Preis2026: CO2_PRICE_PATH[2026].expected,
    });
  });

  it('accepts a self-contained element', () => {
    expect(validateWidgetHtml(validHtml)).toEqual([]);
  });

  it.each([
    ['external script', validHtml.replace('<script>', '<script src="https://cdn.example.com/x.js"></script><script>')],
    ['network call', validHtml.replace('r();})', "fetch('/api');r();})")],
    ['external url', validHtml.replace('Unverbindliche', '<img src="//evil.example.org/p.png"> Unverbindliche')],
    ['navigation', validHtml.replace('r();})', "location.href='x';r();})")],
    ['storage', validHtml.replace('r();})', "localStorage.setItem('a','b');r();})")],
    ['messaging', validHtml.replace('r();})', "parent.postMessage('x','*');r();})")],
    ['iframe', validHtml.replace('<p class="hint">', '<iframe></iframe><p class="hint">')],
    ['link', validHtml.replace('<p class="hint">', '<a href="/x">x</a><p class="hint">')],
    ['no script', '<div><button>Klick</button></div>'.padEnd(400, ' ')],
  ])('rejects an element with %s', (_name, html) => {
    expect(validateWidgetHtml(html).length).toBeGreaterThan(0);
  });

  it('publishes only elements that pass validation', () => {
    const briefs = normalizeBriefs(
      [
        { id: 'Kosten', title: 'Kosten schätzen', summary: 'Fläche einstellen.', brief: 'Slider', cta_route: '/kostenrechner', cta_label: 'Zum Rechner' },
        { id: 'boese', title: 'Böse', summary: 'x', brief: 'y', cta_route: '/nicht-erlaubt' },
        { id: 'drei', title: 'Drittes', summary: 'x', brief: 'y' },
      ],
      ['/kostenrechner'],
    );
    expect(briefs.map((b) => [b.id, b.cta_route])).toEqual([['kosten', '/kostenrechner'], ['boese', null]]);
    const code = parseWidgetResponse(
      `===WIDGET kosten===\n${validHtml}\n===END===\n===WIDGET boese===\n${validHtml.replace('r();})', "fetch('x');r();})")}\n===END===`,
    );
    const { elements, rejected } = assembleElements(briefs, code);
    expect(elements.map((e) => e.id)).toEqual(['kosten']);
    expect(rejected.map((r) => r.id)).toEqual(['boese']);
  });

  it('keeps one placeholder per element and removes unknown ones', () => {
    const html = '<p>a</p><div data-interactive="weg"></div><h2>1</h2><h2>2</h2><h2>3</h2>';
    const { content } = attachInteractiveElements(html, [element]);
    expect(content).toBe('<p>a</p><h2>1</h2><h2>2</h2><div data-interactive="kosten"></div><h2>3</h2>');
    expect(attachInteractiveElements(content, [element]).content).toBe(content);
  });

  it('renders finished elements at their placeholder and skips planned ones', () => {
    const planned = { id: 'plan', title: 'Geplant', summary: 'x', brief: 'y' };
    const elements = finishedElements([element, planned]);
    expect(elements).toHaveLength(1);
    const segments = splitByPlaceholders('<p>a</p><div data-interactive="kosten"></div><div data-interactive="plan"></div><p>b</p>', elements);
    expect(segments.map((s) => s.type)).toEqual(['html', 'interactive', 'html']);
  });

  it('shows title and summary instead of code without JavaScript', () => {
    const html = safeArticleHtml(staticInteractiveFallback('<p>a</p><div data-interactive="kosten"></div>', [element]));
    expect(html).toContain('<strong>Interaktiv: Kosten schätzen</strong> – Fläche einstellen und Kosten sehen.');
    expect(html).not.toContain('script');
  });

  it('isolates the element document from the network', () => {
    const doc = buildWidgetDocument(element);
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain(validHtml);
  });
});
