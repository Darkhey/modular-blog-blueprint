export interface RenovationStep {
  id: string;
  part: string;
  title: string;
  text: string;
  /** Energieklasse des Beispielhauses nach diesem Schritt */
  energyClass: string;
  calculator: { label: string; to: string };
  guide: { label: string; to: string };
}

export const ENERGY_CLASSES = ['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export const UNRENOVATED_CLASS = 'H';

/** Reihenfolge wie im Sanierungsfahrplan: erst die Hülle, dann die Technik. */
export const renovationSteps: RenovationStep[] = [
  {
    id: 'daemmung',
    part: 'Dämmung',
    title: 'Erst die Hülle dicht machen',
    text: 'Dach, Fassade und Kellerdecke verlieren im unsanierten Altbau die meiste Wärme. Wer hier beginnt, braucht später eine kleinere Heizung.',
    energyClass: 'E',
    calculator: { label: 'Dämmstärke berechnen', to: '/daemmungsrechner' },
    guide: { label: 'Dämmung verstehen', to: '/daemmung-isolierung' },
  },
  {
    id: 'fenster',
    part: 'Fenster',
    title: 'Dann die Fenster tauschen',
    text: 'Dreifach verglaste Fenster beenden Zugluft und kalte Scheiben. Mit der Fassade zusammen geplant, lassen sich die Anschlüsse sauber dämmen und das Schimmelrisiko sinkt.',
    energyClass: 'D',
    calculator: { label: 'Kosten schätzen', to: '/kostenrechner' },
    guide: { label: 'Fenster und Türen', to: '/fenster-tueren' },
  },
  {
    id: 'heizung',
    part: 'Heizung',
    title: 'Jetzt passt die Wärmepumpe',
    text: 'Im gedämmten Haus genügt eine niedrige Vorlauftemperatur. Genau dann arbeitet eine Wärmepumpe sparsam, und der Heizkessel im Keller hat ausgedient.',
    energyClass: 'B',
    calculator: { label: 'Heizkosten vergleichen', to: '/heizkostenrechner' },
    guide: { label: 'Heizung modernisieren', to: '/heizung-modernisieren' },
  },
  {
    id: 'solar',
    part: 'Solar',
    title: 'Zum Schluss Strom vom Dach',
    text: 'Die Solaranlage versorgt Wärmepumpe und Haushalt mit eigenem Strom. Weil das Dach schon saniert ist, muss sie dafür nicht noch einmal herunter.',
    energyClass: 'A',
    calculator: { label: 'Solarertrag berechnen', to: '/solarenergie#rechner' },
    guide: { label: 'Solarenergie nutzen', to: '/solarenergie' },
  },
];
