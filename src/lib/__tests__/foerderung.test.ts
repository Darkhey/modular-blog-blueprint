import { describe, expect, it } from 'vitest';
import { berechneFoerderung } from '@/lib/foerderung';
import { BEG_2026 } from '@/data/energyPrices2026';

const waermepumpe = { massnahme: 'waermepumpe', investition: 25000, selbstnutzer: true } as const;

describe('Förderlogik für Startseite und Förderrechner', () => {
  it('rechnet Grundförderung, Klimabonus und regionalen Zuschlag', () => {
    expect(berechneFoerderung(waermepumpe).gesamt).toBe(7500);
    const full = berechneFoerderung({ ...waermepumpe, klimaBonus: true, bundesland: 'Bayern' });
    expect(full).toMatchObject({ prozent: 50, bafaZuschuss: 12500, regional: 1250, gesamt: 13750, eigen: 11250 });
    expect(full.boni).toEqual(['Klimageschwindigkeit +20 %']);
  });

  it('deckelt förderfähige Kosten und Fördersatz', () => {
    const r = berechneFoerderung({ ...waermepumpe, investition: 50000, klimaBonus: true, effizienzBonus: true, einkommensBonus: true });
    expect(r.prozent).toBe(BEG_2026.heizungMaxProzent);
    expect(r.gesamt).toBe(21000);
    expect(r.eigen).toBe(29000);
  });

  it('gewährt Selbstnutzer-Boni nur Selbstnutzern und nur bei Heizungen', () => {
    expect(berechneFoerderung({ ...waermepumpe, selbstnutzer: false, klimaBonus: true }).prozent).toBe(30);
    expect(berechneFoerderung({ massnahme: 'fenster', investition: 20000, selbstnutzer: true, klimaBonus: true }).gesamt).toBe(3000);
  });

  it('erhöht mit iSFP Satz und Kostendeckel der Hülle', () => {
    const base = { massnahme: 'daemmung', investition: 60000, selbstnutzer: true } as const;
    expect(berechneFoerderung(base).gesamt).toBe(4500);
    expect(berechneFoerderung({ ...base, isfp: true }).gesamt).toBe(12000);
  });
});
