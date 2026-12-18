export const foerderrechnerSanierung = {
  path: '/foerderrechner-sanierung',
  title: 'Förderrechner Sanierung – Zuschüsse planen & FAQ',
  description: 'Förderrechner Sanierung: Welche Angaben brauchst du? Zuschüsse und Eigenanteil einschätzen, regionale Programme prüfen und die nächsten Schritte planen.',
  intro: 'Wie viel Förderung könnte deine Sanierung erhalten – und was musst du selbst bezahlen? Hier findest du die Vorbereitung für den Förderrechner, Antworten auf typische Fragen und den direkten Weg zu deiner Schätzung.',
  steps: [
    { title: 'Maßnahme festlegen', text: 'Wähle im Rechner Heizung, Fenster, Dämmung oder Lüftung. Betrachte einzelne Maßnahmen getrennt: Eine Schätzung ist noch keine Förderprüfung für ein ganzes Sanierungspaket.' },
    { title: 'Kosten und Voraussetzungen sammeln', text: 'Halte ein Angebot oder eine Kostenschätzung bereit. Du brauchst außerdem dein Bundesland und Angaben zur Selbstnutzung. Wähle einen iSFP oder Heizungsboni nur aus, wenn die Voraussetzungen auf dein Vorhaben zutreffen.' },
    { title: 'Zuschuss und Eigenanteil vergleichen', text: 'Der Rechner trennt Investition, förderfähige Kosten und geschätzten Zuschuss. Kosten oberhalb eines Förderdeckels bleiben Teil deiner Investition und erhöhen den Eigenanteil.' },
  ],
  faqs: [
    { question: 'Wo finde ich den Förderrechner Sanierung?', answer: 'Der kostenlose Rechner ist unter /foerderrechner erreichbar. Dort kannst du deine Maßnahme, Investitionskosten und dein Bundesland auswählen und Zuschuss sowie Eigenanteil schätzen. Eine Anmeldung ist nicht erforderlich.' },
    { question: 'Welche Unterlagen sollte ich vor der Berechnung bereithalten?', answer: 'Ein Angebot oder eine grobe Kostenschätzung für die ausgewählte Maßnahme reicht für den Einstieg. Prüfe außerdem Angaben zur Selbstnutzung und ob ein individueller Sanierungsfahrplan (iSFP) vorliegt. Der Rechner benötigt keine hochgeladenen Unterlagen.' },
    { question: 'Sind Sanierungskosten und förderfähige Kosten dasselbe?', answer: 'Nein. Deine Investition umfasst die Gesamtkosten. Für die Förderung werden nur die nach dem jeweiligen Programm anerkannten Kosten bis zur geltenden Obergrenze berücksichtigt. Die Schätzung im Rechner ersetzt die Prüfung der einzelnen Angebotspositionen nicht.' },
    { question: 'Kann ich mehrere Sanierungs-Zuschüsse einfach addieren?', answer: 'Nicht ohne Prüfung. Kombinationen, Kostengrenzen und Voraussetzungen hängen von den einzelnen Programmen ab. Die regionalen Zuschläge im Rechner sind pauschale Richtwerte, keine bestätigten Ansprüche. Prüfe die Kombinierbarkeit bei den zuständigen Förderstellen.' },
    { question: 'Berechnet der Förderrechner auch Kredite und Effizienzhäuser?', answer: 'Der Rechner schätzt Zuschüsse für einzelne Maßnahmen. Bei Photovoltaik nennt er den KfW-Kredit 270, berechnet jedoch keine Kreditkonditionen oder einen Direktzuschuss. Eine Effizienzhaus-Finanzierung über KfW 261 wird nicht berechnet.' },
    { question: 'Stellt die Berechnung automatisch einen Förderantrag?', answer: 'Nein. Die Berechnung ist eine unverbindliche Orientierung und keine Förderzusage. Prüfe die aktuellen Programmbedingungen, Antragsfristen und Vertragsanforderungen vor Beauftragung und Maßnahmenbeginn direkt bei der Förderstelle.' },
  ],
};

const url = `https://sanierenundsparen.de${foerderrechnerSanierung.path}`;
export const foerderrechnerSanierungSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', '@id': url, url, name: foerderrechnerSanierung.title, description: foerderrechnerSanierung.description, inLanguage: 'de-DE', relatedLink: 'https://sanierenundsparen.de/foerderrechner' },
    { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: foerderrechnerSanierung.faqs.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Start', item: 'https://sanierenundsparen.de/' },
      { '@type': 'ListItem', position: 2, name: 'Rechner', item: 'https://sanierenundsparen.de/rechner' },
      { '@type': 'ListItem', position: 3, name: 'Förderrechner Sanierung: Überblick', item: url },
    ] },
  ],
};
