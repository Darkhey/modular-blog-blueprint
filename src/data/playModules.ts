// Redaktionell gepflegte Spiele und Geschichten (Seite /spiele, Startseite und
// Artikel ohne eigenes Spiel). Alle Preise, Fördersätze und Emissionsfaktoren
// stammen aus dem zentralen Datensatz, damit Spiele und Rechner nie abweichen.
import {
  BEG_2026,
  CO2_FACTORS,
  DEFAULT_SCENARIO,
  HANDWERKERPREISE_2026,
  PRICE_SCENARIOS,
  SOLAR_2026,
} from './energyPrices2026';
import type { PlayData } from '../../supabase/functions/_shared/playModules';

export interface PlayModule {
  id: string;
  title: string;
  summary: string;
  duration: string;
  /** Matched against topic, title and keywords of an article. */
  match: RegExp;
  play: PlayData;
  cta_route: string;
  cta_label: string;
}

const eur = (value: number) => `${Math.round(value).toLocaleString('de-DE')} €`;
const mid = (band: { min: number; max: number }) => (band.min + band.max) / 2;

// Beispielhaus der Geschichte „Lindenweg“
const DACH_M2 = 120;
const FASSADE_M2 = 140;
const BUDGET = 60_000;
const kosten = {
  dach: mid(HANDWERKERPREISE_2026.dachdaemmung) * DACH_M2,
  fassade: mid(HANDWERKERPREISE_2026.fassadendaemmung) * FASSADE_M2,
  waermepumpe: mid(HANDWERKERPREISE_2026.waermepumpe),
};
const satzMitPlan = BEG_2026.huelleGrund + BEG_2026.isfpBonus;
const eigenHuelle = (summe: number, satz: number, deckel: number) => summe - (Math.min(summe, deckel) * satz) / 100;
export const lindenweg = {
  dachMitPlan: eigenHuelle(kosten.dach, satzMitPlan, BEG_2026.huelleMaxKostenMitIsfp),
  dachOhnePlan: eigenHuelle(kosten.dach, BEG_2026.huelleGrund, BEG_2026.huelleMaxKostenOhneIsfp),
  fassadeMitPlan: eigenHuelle(kosten.fassade, satzMitPlan, BEG_2026.huelleMaxKostenMitIsfp),
  fassadeOhneAntrag: kosten.fassade,
  heizungssatz: BEG_2026.heizungGrund + BEG_2026.klimaBonus,
  waermepumpe:
    kosten.waermepumpe -
    (Math.min(kosten.waermepumpe, BEG_2026.heizungMaxKosten) * (BEG_2026.heizungGrund + BEG_2026.klimaBonus)) / 100,
};

const story: PlayData = {
  type: 'story',
  meters: [
    { id: 'budget', label: 'Budget', unit: '€', start: BUDGET, better: 'high' },
    { id: 'komfort', label: 'Wohnkomfort', unit: 'Punkte', start: 20, better: 'high' },
    { id: 'verbrauch', label: 'Heizbedarf', unit: '%', start: 100, better: 'low' },
  ],
  start: 'erbe',
  scenes: [
    {
      id: 'erbe',
      title: 'Der Schlüssel klemmt',
      text: `Oma Ernas Haus im Lindenweg gehört jetzt dir: Baujahr 1968, 130 m², eine 26 Jahre alte Gasheizung und im Flur ein Luftzug, der Postkarten umwirft. Auf dem Konto liegen ${eur(BUDGET)}. Dein Schwager steht schon mit dem Vorschlaghammer in der Tür. Was machst du zuerst?`,
      choices: [
        {
          label: 'Schwager bremsen, Energieberatung holen',
          feedback: 'Der Schwager schmollt, bekommt aber Kuchen. Zwei Wochen später hast du einen Sanierungsfahrplan in der Hand.',
          effects: {},
          next: 'fahrplan',
        },
        {
          label: 'Neue Heizung! Die alte ist schließlich 26 Jahre alt',
          feedback: `Die Förderung ist beantragt, die Wärmepumpe eingebaut. Mit ${lindenweg.heizungssatz} % Zuschuss bleiben dir ${eur(lindenweg.waermepumpe)} Eigenanteil. Und sie ist riesig.`,
          effects: { budget: -lindenweg.waermepumpe, komfort: 15 },
          next: 'grosse-pumpe',
        },
        {
          label: 'Fassade sofort: Der Maler kennt einen, der hat morgen Zeit',
          feedback: `Montag Gerüst, Freitag fertig, ${eur(lindenweg.fassadeOhneAntrag)} Rechnung. Den Förderantrag wolltest du danach stellen. Danach war zu spät.`,
          effects: { budget: -lindenweg.fassadeOhneAntrag, komfort: 20, verbrauch: -20 },
          next: 'zu-spaet',
        },
      ],
    },
    {
      id: 'fahrplan',
      title: 'Ein Plan auf dem Küchentisch',
      text: `Die Beraterin hat jeden Winkel vermessen. Ihr Rat: erst die Hülle, dann die Heizung. Dein Bonus: Mit Fahrplan steigt der Zuschuss für die Hülle von ${BEG_2026.huelleGrund} auf ${satzMitPlan} %. Auf dem Dachboden kannst du derweil deinen Atem sehen.`,
      choices: [
        {
          label: 'Mit dem Dach anfangen',
          feedback: 'Drei Wochen Lärm, dann Stille. Im Schlafzimmer ist es zum ersten Mal wärmer als im Kühlschrank.',
          effects: { budget: -lindenweg.dachMitPlan, komfort: 20, verbrauch: -20 },
          next: 'nach-dach',
        },
        {
          label: 'Den Fahrplan abheften und erst mal in Ruhe streichen',
          feedback: 'Die Wände sind jetzt salbeigrün. Der Luftzug auch, gefühlt.',
          effects: { komfort: 5 },
          next: 'gruene-waende',
        },
      ],
    },
    {
      id: 'nach-dach',
      title: 'Das Gerüst steht noch',
      text: 'Das Dach ist dicht und gedämmt. Der Gerüstbauer fragt, ob er abbauen soll. Die Fassade ist als Nächstes dran, sagt der Fahrplan. Dein Konto sagt: Atme erst mal durch.',
      choices: [
        {
          label: 'Gerüst nutzen und die Fassade gleich mitmachen',
          feedback: 'Förderantrag vorher gestellt, Gerüst nur einmal bezahlt. Die Nachbarin fragt, ob das Haus neu ist.',
          effects: { budget: -lindenweg.fassadeMitPlan, komfort: 20, verbrauch: -20 },
          next: 'kleine-pumpe',
        },
        {
          label: 'Abbauen lassen, jetzt lieber die Heizung tauschen',
          feedback: 'Die alte Gasheizung verabschiedet sich mit einem letzten Klopfen. Die Wärmepumpe läuft, nur etwas größer als nötig.',
          effects: { budget: -lindenweg.waermepumpe, komfort: 20 },
          next: 'ende-solide',
        },
      ],
    },
    {
      id: 'kleine-pumpe',
      title: 'Jetzt die Heizung',
      text: 'Dach und Fassade sind fertig, das Haus braucht deutlich weniger Wärme. Der Heizungsbauer rechnet neu und schlägt ein kleineres Gerät vor als noch im Frühjahr. Der Schwager findet: „Größer ist immer besser!“',
      choices: [
        {
          label: 'Dem Heizungsbauer vertrauen: klein und passend',
          feedback: 'Das Gerät läuft lange und ruhig, statt ständig an- und auszugehen. Genau so soll es sein.',
          effects: { budget: -lindenweg.waermepumpe, komfort: 25 },
          next: 'ende-musterhaus',
        },
        {
          label: 'Dem Schwager glauben: Hauptsache groß',
          feedback: 'Die Wärmepumpe taktet wie ein nervöser Specht. Warm ist es trotzdem, effizient eher nicht.',
          effects: { budget: -lindenweg.waermepumpe, komfort: 10 },
          next: 'ende-solide',
        },
      ],
    },
    {
      id: 'grosse-pumpe',
      title: 'Der erste Winter',
      text: 'Die Wärmepumpe wurde für das ungedämmte Haus ausgelegt und arbeitet auf Hochtouren. Oben verschwindet die Wärme durchs Dach, unten kommt die Stromabrechnung. Was nun?',
      choices: [
        {
          label: 'Das Dach dämmen, besser spät als nie',
          feedback: `Ohne Fahrplan gibt es ${BEG_2026.huelleGrund} statt ${satzMitPlan} % Zuschuss. Das Haus wird warm, die Pumpe ist jetzt allerdings eine Nummer zu groß.`,
          effects: { budget: -lindenweg.dachOhnePlan, komfort: 25, verbrauch: -20 },
          next: 'ende-umweg',
        },
        {
          label: 'Dicke Socken kaufen',
          feedback: 'Es sind sehr schöne Socken. Der Rest des Hauses bleibt, wie er ist.',
          effects: { komfort: -10 },
          next: 'ende-socken',
        },
      ],
    },
    {
      id: 'gruene-waende',
      title: 'Januar, minus acht Grad',
      text: 'Die Wände sind hübsch, aber eiskalt. Die Gasheizung macht Geräusche, die der Schornsteinfeger mit „Oha“ kommentiert. Der Fahrplan liegt noch im Ordner.',
      choices: [
        {
          label: 'Ordner auf, Dach dämmen, dann Heizung tauschen',
          feedback: 'Zwei Förderanträge, zwei Baustellen, ein warmes Haus. Der Anstrich hat es überlebt.',
          effects: { budget: -(lindenweg.dachMitPlan + lindenweg.waermepumpe), komfort: 40, verbrauch: -20 },
          next: 'ende-solide',
        },
        {
          label: 'Noch einen Winter aussitzen',
          feedback: 'Du kennst jetzt alle Wolldecken-Hersteller beim Vornamen.',
          effects: { komfort: -10 },
          next: 'ende-socken',
        },
      ],
    },
    {
      id: 'zu-spaet',
      title: 'Der Antrag, der keiner war',
      text: 'Die Fassade ist schick, der Zuschuss verschenkt: Die Förderung muss vor Beginn der Arbeiten geregelt sein. Jetzt steht die Heizung an, und der Heizungsbauer hätte auch „morgen Zeit“.',
      choices: [
        {
          label: 'Diesmal zuerst die Förderung klären, dann starten',
          feedback: `Gelernt! ${lindenweg.heizungssatz} % Zuschuss auf die Wärmepumpe, dein Anteil: ${eur(lindenweg.waermepumpe)}.`,
          effects: { budget: -lindenweg.waermepumpe, komfort: 25 },
          next: 'ende-umweg',
        },
        {
          label: 'Wird schon passen, morgen geht es los',
          feedback: `Schon wieder ohne Zuschuss: ${eur(kosten.waermepumpe)} aus eigener Tasche. Der Schwager schweigt vielsagend.`,
          effects: { budget: -kosten.waermepumpe, komfort: 25 },
          next: 'ende-ohne-zuschuss',
        },
      ],
    },
    {
      id: 'ende-musterhaus',
      title: 'Das Haus, das alle besichtigen wollen',
      text: 'Erst planen, dann dämmen, dann die passende Heizung: Du hast jeden Zuschuss mitgenommen und kein Gerät zu groß gekauft. Oma Erna hätte dir auf die Schulter geklopft und gefragt, ob du was gegessen hast.',
      choices: [],
      rating: 'gut',
    },
    {
      id: 'ende-solide',
      title: 'Solide saniert, mit Luft nach oben',
      text: 'Es ist warm, und auf dem Konto ist noch etwas übrig. Die Heizung ist allerdings etwas größer als nötig. Wer erst die Hülle fertigstellt und dann die Heizung auslegt, holt mehr heraus.',
      choices: [],
      rating: 'mittel',
    },
    {
      id: 'ende-umweg',
      title: 'Angekommen, mit Umweg',
      text: 'Dein Haus ist besser als vorher, aber die Reihenfolge hat dich Zuschüsse oder Effizienz gekostet. Der Merksatz fürs nächste Mal: Plan, Förderung, Hülle, Heizung.',
      choices: [],
      rating: 'mittel',
    },
    {
      id: 'ende-socken',
      title: 'Team Wollsocke',
      text: 'Das Budget ist geschont, die Energie nicht: Dein Haus verliert weiter Wärme, und du heizt gegen das Wetter an. Die gute Nachricht: Ein Sanierungsfahrplan wird nicht schlecht. Du kannst jederzeit anfangen.',
      choices: [],
      rating: 'schwach',
    },
    {
      id: 'ende-ohne-zuschuss',
      title: 'Schönes Haus, leeres Konto',
      text: 'Technisch steht dein Haus ordentlich da. Aber du hast zweimal auf Zuschüsse verzichtet, nur weil der Bagger schneller war als der Antrag. Erst Förderung klären, dann beauftragen: Dieser eine Satz ist fünfstellig.',
      choices: [],
      rating: 'schwach',
    },
  ],
};

const januar: PlayData = {
  type: 'story',
  meters: [
    { id: 'nerven', label: 'Nerven', unit: 'Punkte', start: 60, better: 'high' },
    { id: 'zukunft', label: 'Zukunftssicherheit', unit: 'Punkte', start: 30, better: 'high' },
  ],
  start: 'stille',
  scenes: [
    {
      id: 'stille',
      title: 'Freitag, 21:40 Uhr',
      text: 'Draußen sind es minus sechs Grad, drinnen läuft ein Krimi. Dann wird es still. Zu still. Die Heizung im Keller zeigt einen Fehlercode, der aussieht wie ein Autokennzeichen. Was tust du?',
      choices: [
        {
          label: 'Notdienst anrufen',
          feedback: 'Um 23:15 Uhr steht jemand mit Stirnlampe im Keller. Die Heizung brummt wieder. „Lange macht die nicht mehr“, sagt der Mann und trinkt deinen Kaffee aus.',
          effects: { nerven: 10 },
          next: 'gnadenfrist',
        },
        {
          label: 'Selbst reparieren, dafür gibt es doch Videos',
          feedback: 'Du findest den Reset-Knopf. Die Heizung findet dich lustig. An Gas und Elektrik gehören wirklich nur Fachleute.',
          effects: { nerven: -25 },
          next: 'kalter-samstag',
        },
      ],
    },
    {
      id: 'gnadenfrist',
      title: 'Die Gnadenfrist',
      text: 'Die Heizung läuft, aber sie klingt wie ein Moped. Du hast vielleicht noch diesen Winter. Dein Heizungsbauer bietet an, schon mal zu planen.',
      choices: [
        {
          label: 'Jetzt planen: Heizlast berechnen, Angebote vergleichen',
          feedback: 'Drei Angebote, eine Heizlastberechnung und ein Aha-Moment: Mit zwei größeren Heizkörpern reicht eine niedrige Vorlauftemperatur.',
          effects: { nerven: 10, zukunft: 30 },
          next: 'antrag',
        },
        {
          label: 'Läuft doch! Um den Rest kümmere ich mich im Sommer',
          feedback: 'Der Sommer kommt, der Sommer geht. Im November macht es wieder klack.',
          effects: { nerven: -20 },
          next: 'kalter-samstag',
        },
      ],
    },
    {
      id: 'kalter-samstag',
      title: '14 Grad im Wohnzimmer',
      text: 'Die Familie trägt Skiunterwäsche, die Katze liegt auf dem Router. Die alte Heizung ist endgültig hin. Der Heizungsbauer hat zwei Vorschläge.',
      choices: [
        {
          label: 'Mobile Mietheizung überbrücken und in Ruhe das neue System planen',
          feedback: 'Ein Kasten auf Rädern brummt in der Einfahrt und kauft dir das Wertvollste auf jeder Baustelle: Zeit.',
          effects: { nerven: 15, zukunft: 20 },
          next: 'antrag',
        },
        {
          label: 'Irgendeine Heizung, egal welche, Hauptsache Montag',
          feedback: 'Montag ist es warm. Dienstag liest du nach, was du da eigentlich unterschrieben hast.',
          effects: { nerven: 15, zukunft: -15 },
          next: 'ende-hauruck',
        },
      ],
    },
    {
      id: 'antrag',
      title: 'Der Papierkram',
      text: `Die Wärmepumpe steht fest, der Vertrag liegt auf dem Tisch. Bis zu ${BEG_2026.heizungMaxProzent} % Zuschuss sind möglich, je nach Voraussetzungen. Der Kugelschreiber zuckt.`,
      choices: [
        {
          label: 'Vertrag mit Förderklausel abschließen, Antrag stellen, dann bauen',
          feedback: 'Der Vertrag gilt erst, wenn die Förderzusage da ist. Zwei Wochen Geduld, dafür ein dicker Zuschuss.',
          effects: { nerven: 5, zukunft: 30 },
          next: 'ende-warm',
        },
        {
          label: 'Gleich loslegen, der Antrag kann warten',
          feedback: 'Kann er nicht. Wer vor dem Antrag mit dem Bau beginnt, geht in der Regel leer aus.',
          effects: { nerven: -20, zukunft: 20 },
          next: 'ende-teuer',
        },
      ],
    },
    {
      id: 'ende-warm',
      title: 'Warm, gefördert, entspannt',
      text: 'Die neue Heizung schnurrt, der Zuschuss ist bewilligt, der Krimi läuft weiter. Dein Geheimnis: Du hast aus der Panne ein Projekt gemacht statt einen Notkauf.',
      choices: [],
      rating: 'gut',
    },
    {
      id: 'ende-teuer',
      title: 'Warm, aber teuer erkauft',
      text: 'Technisch hast du alles richtig gemacht, nur die Reihenfolge nicht: Der Förderantrag gehört vor den Baubeginn. Das hat dich einen großen Zuschuss gekostet.',
      choices: [],
      rating: 'mittel',
    },
    {
      id: 'ende-hauruck',
      title: 'Der Hauruck-Kauf',
      text: 'Es ist warm, aber du hast unter Zeitdruck eine Entscheidung für rund zwanzig Jahre getroffen. Ohne Heizlast, ohne Vergleich, ohne geklärte Förderung. Tipp: Ist deine Heizung alt, plane den Tausch, solange sie noch läuft.',
      choices: [],
      rating: 'schwach',
    },
  ],
};

const strom = PRICE_SCENARIOS[DEFAULT_SCENARIO];

export const playModules: PlayModule[] = [
  {
    id: 'lindenweg',
    title: 'Oma Ernas Haus im Lindenweg',
    summary: `Du erbst ein zugiges Haus und ${eur(BUDGET)} Budget. Jede Entscheidung hat Folgen, und nur ein Weg führt zum Musterhaus.`,
    duration: '3 Min.',
    match: /sanierung|dämm|fassade|dach|altbau|kernsanier|isolier/i,
    play: story,
    cta_route: '/kostenrechner',
    cta_label: 'Jetzt mit deinem eigenen Haus rechnen',
  },
  {
    id: 'heizung-kaputt',
    title: 'Freitagabend, minus sechs Grad, Heizung aus',
    summary: 'Eine kurze Geschichte über kalte Füße, Fehlercodes und die Frage, ob du dem Schraubendreher oder dem Fachmann vertraust.',
    duration: '2 Min.',
    match: /heiz|wärmepumpe|gas|pellet|thermostat/i,
    play: januar,
    cta_route: '/heizkostenrechner',
    cta_label: 'Heizkosten vergleichen, solange es warm ist',
  },
  {
    id: 'sanierungsmythen',
    title: 'Stammtisch oder Stand der Technik?',
    summary: 'Sechs Sätze, die auf jeder Grillparty fallen. Welche stimmen wirklich?',
    duration: '2 Min.',
    match: /fenster|schimmel|lüft|feucht|bad|keller|smart/i,
    play: {
      type: 'myth',
      items: [
        {
          statement: 'Gedämmte Wände können nicht mehr atmen, deshalb schimmelt es.',
          answer: false,
          explanation: 'Wände atmen auch ungedämmt nicht. Feuchte Luft verschwindet durchs Lüften. Fachgerechte Dämmung macht die Innenseite der Wand wärmer und senkt damit das Schimmelrisiko.',
        },
        {
          statement: 'Wer neue, dichte Fenster einbaut, sollte auch über das Lüften nachdenken.',
          answer: true,
          explanation: 'Alte Fenster lüften durch ihre Ritzen ungewollt mit. Fällt das weg, bleibt mehr Feuchte im Raum. Deshalb gehört zum Fenstertausch ein Blick auf das Lüftungskonzept.',
        },
        {
          statement: 'Das Thermostat auf 5 zu drehen macht den Raum schneller warm.',
          answer: false,
          explanation: 'Die Zahl legt nur fest, bei welcher Raumtemperatur das Ventil schließt. Bis dahin ist es auf Stufe 3 genauso offen. Auf 5 wird es nicht schneller warm, sondern am Ende zu warm.',
        },
        {
          statement: 'Eine Wärmepumpe funktioniert nur mit Fußbodenheizung.',
          answer: false,
          explanation: 'Entscheidend ist eine niedrige Vorlauftemperatur. Die lässt sich oft auch mit passenden, teils größeren Heizkörpern erreichen. Klarheit bringt eine Heizlastberechnung.',
        },
        {
          statement: 'Die oberste Geschossdecke zu dämmen ist oft günstiger als das ganze Dach.',
          answer: true,
          explanation: 'Die Fläche ist kleiner und gut zugänglich, ein Gerüst braucht es meist nicht. Ideal, wenn der Dachboden ohnehin unbeheizt bleibt.',
        },
        {
          statement: 'Ein hydraulischer Abgleich bringt nur bei neuen Heizungen etwas.',
          answer: false,
          explanation: 'Er sorgt dafür, dass jeder Heizkörper die passende Wassermenge bekommt. Gerade in bestehenden Anlagen behebt das den Klassiker: oben kalt, unten Sauna.',
        },
      ],
    },
    cta_route: '/energie-check',
    cta_label: 'Schwachstellen im eigenen Haus finden',
  },
  {
    id: 'foerder-solar-mythen',
    title: 'Geld vom Staat, Strom vom Dach: Stimmt das?',
    summary: 'Sechs Behauptungen zu Förderung und Solarstrom. Bei einer verlieren viele Bauherren richtig Geld.',
    duration: '2 Min.',
    match: /förder|bafa|kfw|zuschuss|solar|photovoltaik|balkon|pv/i,
    play: {
      type: 'myth',
      items: [
        {
          statement: 'Den Förderantrag kann ich in Ruhe stellen, wenn der Umbau fertig ist.',
          answer: false,
          explanation: 'Das ist der teuerste Irrtum der Runde. Bei der Bundesförderung muss der Antrag vor Beginn der Arbeiten gestellt sein.',
        },
        {
          statement: `Beim Heizungstausch sind bis zu ${BEG_2026.heizungMaxProzent} % Zuschuss möglich.`,
          answer: true,
          explanation: `Grundförderung und Boni zusammen sind bei ${BEG_2026.heizungMaxProzent} % gedeckelt, gerechnet auf höchstens ${eur(BEG_2026.heizungMaxKosten)} für die erste Wohneinheit. Welche Boni du bekommst, hängt unter anderem von Einkommen und alter Heizung ab (Stand 2026).`,
        },
        {
          statement: 'Photovoltaik lohnt sich nur auf einem reinen Süddach.',
          answer: false,
          explanation: 'Ost-West-Dächer liefern etwas weniger Jahresertrag, dafür mehr Strom am Morgen und am Abend. Also genau dann, wenn viele zu Hause sind.',
        },
        {
          statement: 'Ein Sanierungsfahrplan kann den Zuschuss für die Dämmung erhöhen.',
          answer: true,
          explanation: `Mit individuellem Sanierungsfahrplan steigt der Satz für die Gebäudehülle von ${BEG_2026.huelleGrund} auf ${satzMitPlan} %, und es werden höhere Kosten anerkannt (Stand 2026).`,
        },
        {
          statement: 'Für ein Balkonkraftwerk brauche ich grundsätzlich eine Baugenehmigung.',
          answer: false,
          explanation: 'In der Regel nicht. Es muss aber im Marktstammdatenregister angemeldet werden. In Mietwohnungen, Eigentümergemeinschaften und bei Denkmalschutz gelten eigene Regeln.',
        },
        {
          statement: 'Beim Kauf einer typischen PV-Anlage fürs Eigenheim fallen 0 % Mehrwertsteuer an.',
          answer: true,
          explanation: 'Der Nullsteuersatz gilt für Lieferung und Installation üblicher Anlagen auf und an Wohngebäuden, einschließlich Speicher.',
        },
      ],
    },
    cta_route: '/foerderrechner',
    cta_label: 'Eigene Förderung schätzen',
  },
  {
    id: 'schaetz-duell',
    title: 'Schätz mal: Was kostet das wirklich?',
    summary: 'Fünf Zahlen rund ums Haus. Wer bei allen nah dran ist, darf sich offiziell Bauherr nennen.',
    duration: '2 Min.',
    match: /kosten|preis|budget|energie|strom|speicher|geg/i,
    play: {
      type: 'estimate',
      items: [
        {
          question: 'Eine Familie verheizt 20.000 kWh Gas im Jahr. Was kostet das?',
          unit: '€', min: 500, max: 6000, step: 100,
          answer: Math.round(20_000 * strom.gas),
          explanation: `20.000 kWh mal ${strom.gas.toLocaleString('de-DE')} € je kWh, dem Gaspreis unseres realistischen Szenarios.`,
        },
        {
          question: 'Dieselbe Familie, 20.000 kWh Gas: Wie viel CO₂ entsteht dabei im Jahr?',
          unit: 'kg', min: 0, max: 15000, step: 100,
          answer: Math.round(20_000 * CO2_FACTORS.gas),
          explanation: `Pro Kilowattstunde Gas werden ${CO2_FACTORS.gas.toLocaleString('de-DE')} kg CO₂ frei. Übers Jahr sind das gut vier Tonnen.`,
        },
        {
          question: 'Was kosten 100 m² Dachdämmung im Mittel, vor Förderung?',
          unit: '€', min: 2000, max: 45000, step: 250,
          answer: mid(HANDWERKERPREISE_2026.dachdaemmung) * 100,
          explanation: `Die Spanne reicht von ${HANDWERKERPREISE_2026.dachdaemmung.min} bis ${HANDWERKERPREISE_2026.dachdaemmung.max} € pro Quadratmeter, je nach Verfahren und Zustand des Dachs.`,
        },
        {
          question: 'Und eine Photovoltaikanlage mit 8 kWp ohne Speicher?',
          unit: '€', min: 3000, max: 40000, step: 200,
          answer: SOLAR_2026.systempreisProKwp.klein * 8,
          explanation: `Wir rechnen mit ${eur(SOLAR_2026.systempreisProKwp.klein)} pro kWp für kleine Anlagen, fertig installiert.`,
        },
        {
          question: 'Wie hoch ist der maximale Zuschuss für eine neue Heizung im Einfamilienhaus?',
          unit: '€', min: 0, max: 60000, step: 500,
          answer: (BEG_2026.heizungMaxKosten * BEG_2026.heizungMaxProzent) / 100,
          explanation: `Höchstens ${BEG_2026.heizungMaxProzent} % von ${eur(BEG_2026.heizungMaxKosten)} förderfähigen Kosten (Stand 2026).`,
        },
      ],
    },
    cta_route: '/rechner',
    cta_label: 'Zu allen Rechnern',
  },
  {
    id: 'reihenfolge',
    title: 'Bring Ordnung auf die Baustelle',
    summary: 'Fünf Schritte, eine sinnvolle Reihenfolge. Klingt leicht, kostet in echt aber oft Tausende.',
    duration: '1 Min.',
    match: /reihenfolge|fahrplan|planung|ablauf|fehler/i,
    play: {
      type: 'order',
      question: 'Du willst Dach, Fassade und Heizung erneuern. Was kommt zuerst, was zuletzt?',
      items: [
        { label: 'Bestand prüfen lassen und Sanierungsfahrplan erstellen', reason: 'Ohne Bestandsaufnahme planst du im Nebel. Der Fahrplan kann außerdem den Zuschuss erhöhen.' },
        { label: 'Förderung klären und Anträge stellen', reason: 'Das muss vor Beginn der Arbeiten passieren, sonst ist der Zuschuss in der Regel weg.' },
        { label: 'Dach und Fassade dämmen', reason: 'Erst die Hülle: Danach steht fest, wie viel Wärme das Haus noch braucht.' },
        { label: 'Neue Heizung passend auslegen und einbauen', reason: 'Nach der Dämmung reicht oft ein kleineres Gerät, das effizienter läuft.' },
        { label: 'Im ersten Winter Verbrauch prüfen und Heizkurve nachstellen', reason: 'Das geht erst im echten Betrieb und holt oft noch einmal spürbar Effizienz heraus.' },
      ],
    },
    cta_route: '/sanierungscheck',
    cta_label: 'Eigene Reihenfolge ermitteln',
  },
];

/** Matching module for an article without its own game; the title counts before the topic. */
export function suggestPlayModule(post: { title: string; topic?: string }): PlayModule | null {
  // Specific modules are checked before the general renovation story.
  const ordered = [...playModules].reverse();
  for (const text of [post.title, post.topic ?? '']) {
    const hit = ordered.find((m) => m.match.test(text));
    if (hit) return hit;
  }
  return null;
}

export const playHub = {
  path: '/spiele',
  title: 'Sanierungs-Spiele: Geschichten, Mythen & Schätzduell',
  description:
    'Spielerisch sanieren lernen: Triff Entscheidungen in interaktiven Geschichten, entlarve Bau-Mythen und schätze echte Kosten. Kostenlos und ohne Anmeldung.',
  heading: 'Spielerisch sanieren',
  intro:
    'Hier darfst du alles falsch machen, ohne dass es einen Cent kostet. Triff Entscheidungen, entlarve Mythen und finde heraus, wie gut dein Gefühl für Baukosten ist.',
  note: 'Geschichten sind vereinfacht. Preise und Fördersätze stammen aus denselben Annahmen wie unsere Rechner (Stand 2026) und ersetzen keine Beratung.',
};
