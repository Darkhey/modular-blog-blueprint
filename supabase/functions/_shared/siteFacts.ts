// Central facts the article model has to use, so articles and calculators
// state the same numbers. Edge functions cannot import from src/, therefore
// this mirrors src/data/energyPrices2026.ts; src/lib/articleGeneration.test.ts
// fails when the two diverge.

export const SITE_FACTS = {
  prices: { strom: 0.34, gas: 0.115, oel: 0.12, pellets: 0.085, fernwaerme: 0.14, wpStrom: 0.28 },
  co2: { gas: 0.201, oel: 0.266 },
  co2Price: { 2026: 65, 2030: 120 },
  beg: {
    heizungGrund: 30,
    klimaBonus: 20,
    effizienzBonus: 5,
    einkommensBonus: 30,
    einkommensGrenze: 40000,
    heizungMaxProzent: 70,
    heizungMaxKosten: 30000,
    huelleGrund: 15,
    isfpBonus: 5,
    huelleMaxKostenMitIsfp: 60000,
    huelleMaxKostenOhneIsfp: 30000,
  },
  uValues: { aussenwand: 0.24, dach: 0.2, oberste_geschossdecke: 0.24, kellerdecke: 0.3, fenster: 1.3, haustuer: 1.8 },
  trades: {
    fassadendaemmung: { min: 130, max: 260 },
    dachdaemmung: { min: 85, max: 210 },
    fenster: { min: 650, max: 1300 },
    kellerdecke: { min: 32, max: 85 },
    waermepumpe: { min: 22000, max: 42000 },
    pelletheizung: { min: 24000, max: 36000 },
  },
  solar: {
    systempreisProKwp: { klein: 1650, mittel: 1350, gross: 1100 },
    speicherPreisProKwh: 550,
    wallboxPreis: 1400,
    einspeiseverguetungBis10kwp: 7.86,
  },
} as const;

const de = (n: number) => n.toLocaleString("de-DE");
const band = (b: { min: number; max: number }) => `${de(b.min)}–${de(b.max)}`;

export function factsPromptBlock(): string {
  const { prices: p, co2, co2Price, beg, uValues: u, trades: t, solar: s } = SITE_FACTS;
  return `
VERBINDLICHE ZAHLEN DER SEITE (Datenstand 2026, dieselben Werte wie in unseren Rechnern):
- Energiepreise je kWh: Strom ${de(p.strom)} €, Wärmepumpenstrom ${de(p.wpStrom)} €, Gas ${de(p.gas)} €, Heizöl ${de(p.oel)} €, Pellets ${de(p.pellets)} €, Fernwärme ${de(p.fernwaerme)} €.
- CO2: Gas ${de(co2.gas)} kg/kWh, Heizöl ${de(co2.oel)} kg/kWh; CO2-Preis 2026 ca. ${co2Price[2026]} €/t, Annahme 2030 ca. ${co2Price[2030]} €/t.
- Heizungstausch (KfW 458): ${beg.heizungGrund} % Grundförderung, +${beg.klimaBonus} % Klimageschwindigkeits-Bonus (Selbstnutzer), +${beg.effizienzBonus} % Effizienzbonus, +${beg.einkommensBonus} % Einkommensbonus (bis ${de(beg.einkommensGrenze)} € Haushaltseinkommen); maximal ${beg.heizungMaxProzent} % von höchstens ${de(beg.heizungMaxKosten)} € für die erste Wohneinheit.
- Gebäudehülle (BAFA): ${beg.huelleGrund} %, mit individuellem Sanierungsfahrplan (iSFP) ${beg.huelleGrund + beg.isfpBonus} %; förderfähig bis ${de(beg.huelleMaxKostenOhneIsfp)} € ohne bzw. ${de(beg.huelleMaxKostenMitIsfp)} € mit iSFP.
- Kostenspannen: Fassadendämmung ${band(t.fassadendaemmung)} €/m², Dachdämmung ${band(t.dachdaemmung)} €/m², Kellerdecke ${band(t.kellerdecke)} €/m², Fenster ${band(t.fenster)} €/Stück, Wärmepumpe ${band(t.waermepumpe)} €, Pelletheizung ${band(t.pelletheizung)} €.
- U-Wert-Anforderungen (W/m²K): Außenwand ${de(u.aussenwand)}, Dach ${de(u.dach)}, oberste Geschossdecke ${de(u.oberste_geschossdecke)}, Kellerdecke ${de(u.kellerdecke)}, Fenster ${de(u.fenster)}, Haustür ${de(u.haustuer)}.
- Photovoltaik je kWp: ${de(s.systempreisProKwp.klein)} € (unter 10 kWp), ${de(s.systempreisProKwp.mittel)} € (10–20 kWp), ${de(s.systempreisProKwp.gross)} € (darüber); Speicher ${de(s.speicherPreisProKwh)} €/kWh, Wallbox ${de(s.wallboxPreis)} €; Einspeisevergütung bis 10 kWp ${de(s.einspeiseverguetungBis10kwp)} ct/kWh.
Verwende für diese Größen genau diese Werte. Andere Zahlen nur, wenn sie allgemein gesichert sind, als Spanne und mit "ca." – im Zweifel weglassen. Fördersätze mit "Stand 2026, vor Antrag bei KfW/BAFA prüfen" kennzeichnen.
`;
}
