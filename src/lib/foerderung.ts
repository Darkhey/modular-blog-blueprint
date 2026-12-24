// Förderlogik für Förderrechner und Startseite. Sätze und Deckel kommen aus
// energyPrices2026, damit alle Rechner dieselben Annahmen verwenden.
import { BEG_2026, REGIONALE_TOPUPS_2026 } from '@/data/energyPrices2026';

export type MassnahmeId =
  | 'waermepumpe'
  | 'biomasse'
  | 'solarthermie'
  | 'fenster'
  | 'daemmung'
  | 'lueftung'
  | 'solar';

export interface Massnahme {
  id: MassnahmeId;
  label: string;
  /** BAFA-/KfW-Grundförderung in % der förderfähigen Kosten */
  bafa: number;
  /** Maximale förderfähige Kosten (EUR) */
  maxKosten: number;
  /** iSFP-Bonus möglich? */
  isfpEligible: boolean;
  /** Kategorie für Hinweise */
  hint: string;
}

export const MASSNAHMEN: Massnahme[] = [
  { id: 'waermepumpe', label: 'Wärmepumpe', bafa: BEG_2026.heizungGrund, maxKosten: BEG_2026.heizungMaxKosten, isfpEligible: false, hint: 'Klimageschwindigkeits-Bonus +20 % bis 31.12.2028, Effizienzbonus +5 % für Sole/Wasser-WP, Einkommensbonus +30 % bei zvE ≤ 40.000 €.' },
  { id: 'biomasse', label: 'Biomasse-Heizung (Pellet)', bafa: 10, maxKosten: BEG_2026.heizungMaxKosten, isfpEligible: false, hint: 'Emissionsminderungs-Zuschlag 2.500 € bei Feinstaub < 2,5 mg/m³. Klimageschwindigkeits-Bonus nur beim Heizungstausch.' },
  { id: 'solarthermie', label: 'Solarthermie', bafa: BEG_2026.heizungGrund, maxKosten: BEG_2026.heizungMaxKosten, isfpEligible: false, hint: 'Kombinierbar mit Heizungstausch. Voller Grundzuschuss 30 %.' },
  { id: 'fenster', label: 'Fenster & Außentüren', bafa: BEG_2026.huelleGrund, maxKosten: BEG_2026.huelleMaxKostenOhneIsfp, isfpEligible: true, hint: 'Uw ≤ 0,95 W/m²K (Fenster) bzw. ≤ 1,3 W/m²K (Haustüren). Mit iSFP: 20 % Zuschuss auf bis zu 60.000 €/WE.' },
  { id: 'daemmung', label: 'Dämmung Hülle/Dach', bafa: BEG_2026.huelleGrund, maxKosten: BEG_2026.huelleMaxKostenOhneIsfp, isfpEligible: true, hint: 'Mindest-U-Werte nach BEG 2026 (Fassade 0,20 / Dach 0,14). Mit iSFP: 20 % auf 60.000 € Kostendeckel.' },
  { id: 'lueftung', label: 'Lüftungsanlage mit WRG', bafa: BEG_2026.huelleGrund, maxKosten: BEG_2026.huelleMaxKostenOhneIsfp, isfpEligible: true, hint: 'Wärmerückgewinnungsgrad ≥ 80 %. Zusammen mit Dämmung als Paket sinnvoll.' },
  { id: 'solar', label: 'Photovoltaik (KfW 270)', bafa: 0, maxKosten: 0, isfpEligible: false, hint: 'Kein Direktzuschuss – KfW-Kredit 270 mit zinsgünstiger Finanzierung. Wirtschaftlichkeit über 0 % MwSt., Einspeisevergütung und Eigenverbrauch.' },
];

export interface FoerderInputs {
  massnahme: MassnahmeId;
  investition: number;
  selbstnutzer: boolean;
  klimaBonus?: boolean;
  effizienzBonus?: boolean;
  einkommensBonus?: boolean;
  isfp?: boolean;
  /** Ohne Angabe wird nur die Bundesförderung berechnet. */
  bundesland?: string;
}

const HEIZUNG: MassnahmeId[] = ['waermepumpe', 'biomasse', 'solarthermie'];
const HUELLE: MassnahmeId[] = ['fenster', 'daemmung', 'lueftung'];

export function berechneFoerderung(input: FoerderInputs) {
  const { massnahme, investition, selbstnutzer, klimaBonus, effizienzBonus, einkommensBonus, isfp, bundesland } = input;
  const m = MASSNAHMEN.find((x) => x.id === massnahme)!;
  const isHeizung = HEIZUNG.includes(m.id);
  const isHuelle = HUELLE.includes(m.id);

  // Der Deckel hängt beim Hüllensegment davon ab, ob ein iSFP vorliegt.
  const maxKosten = isHuelle
    ? (isfp ? BEG_2026.huelleMaxKostenMitIsfp : BEG_2026.huelleMaxKostenOhneIsfp)
    : m.maxKosten;
  const foerderfaehig = Math.min(investition, maxKosten || investition);

  let prozent = m.bafa;
  const boni: string[] = [];
  const addBonus = (applies: boolean | undefined, percent: number, label: string) => {
    if (!applies) return;
    prozent += percent;
    boni.push(`${label} +${percent} %`);
  };
  addBonus(isHeizung && selbstnutzer && klimaBonus, BEG_2026.klimaBonus, 'Klimageschwindigkeit');
  addBonus(m.id === 'waermepumpe' && effizienzBonus, BEG_2026.effizienzBonus, 'Effizienzbonus');
  addBonus(isHeizung && selbstnutzer && einkommensBonus, BEG_2026.einkommensBonus, 'Einkommensbonus');
  addBonus(isfp && m.isfpEligible, BEG_2026.isfpBonus, 'iSFP-Bonus');

  prozent = Math.min(prozent, isHeizung ? BEG_2026.heizungMaxProzent : isHuelle ? BEG_2026.huelleMaxProzent : 25);

  const bafaZuschuss = (foerderfaehig * prozent) / 100;
  const emZuschlag = m.id === 'biomasse' ? BEG_2026.biomasseEmZuschlag : 0;
  const regional = (((bundesland && REGIONALE_TOPUPS_2026[bundesland]) || 0) * foerderfaehig) / 100;
  const gesamt = bafaZuschuss + regional + emZuschlag;
  const eigen = Math.max(0, investition - gesamt);

  return { m, investition, foerderfaehig, prozent, bafaZuschuss, emZuschlag, regional, gesamt, eigen, isHeizung, boni };
}
