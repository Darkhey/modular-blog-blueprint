import { useId, useMemo, useState } from 'react';
import CalculatorHero from '@/components/calculators/CalculatorHero';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import RelatedCalculators from '@/components/shared/RelatedCalculators';
import CalculatorFaqSection from '@/components/shared/CalculatorFaqSection';
import CalculatorHowToSection from '@/components/shared/CalculatorHowToSection';
import ShareResults from '@/components/shared/ShareResults';
import ResultsPDFExport from '@/components/shared/ResultsPDFExport';
import { useShareableInputs } from '@/hooks/useShareableInputs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

import InfoHint from '@/components/calculators/shared/InfoHint';
import { FOERDER_BEGRIFFE, getFoerderBegriff } from '@/data/foerderGlossar';
import { Link } from 'react-router-dom';
import { REGIONALE_TOPUPS_2026 } from '@/data/energyPrices2026';
import { berechneFoerderung, MASSNAHMEN, type MassnahmeId } from '@/lib/foerderung';
import { Euro, ArrowRight, Sparkles, AlertTriangle } from 'lucide-react';

const hint = (id: string) => getFoerderBegriff(id)?.short ?? '';


const BUNDESLAENDER = Object.keys(REGIONALE_TOPUPS_2026) as (keyof typeof REGIONALE_TOPUPS_2026)[];

const formatEuro = (n: number) =>
  n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const FoerderrechnerPage = () => {
  const kostenId = useId();
  const [massnahme, setMassnahme] = useState<MassnahmeId>('waermepumpe');
  const [kosten, setKosten] = useState('25000');
  const [bundesland, setBundesland] = useState<string>('Bayern');
  const [klimaBonus, setKlimaBonus] = useState(true);
  const [effizienzBonus, setEffizienzBonus] = useState(false);
  const [einkommensBonus, setEinkommensBonus] = useState(false);
  const [isfp, setIsfp] = useState(false);
  const [selbstnutzer, setSelbstnutzer] = useState(true);

  const result = useMemo(() => {
    const investition = Math.max(0, Number(kosten.replace(',', '.')) || 0);
    const r = berechneFoerderung({ massnahme, investition, bundesland, klimaBonus, effizienzBonus, einkommensBonus, isfp, selbstnutzer });
    const boni = r.boni.join(', ');
    return { ...r, inputs: { massnahme: r.m.label, bundesland, selbstnutzer, isfp, boni } };
  }, [massnahme, kosten, bundesland, klimaBonus, effizienzBonus, einkommensBonus, isfp, selbstnutzer]);

  // Eingaben als URL-Parameter teilbar machen
  useShareableInputs({
    values: { massnahme, kosten, bundesland, klimaBonus, effizienzBonus, einkommensBonus, isfp, selbstnutzer },
    onRestore: (r) => {
      if (typeof r.massnahme === 'string' && MASSNAHMEN.some((m) => m.id === r.massnahme)) setMassnahme(r.massnahme as MassnahmeId);
      if (r.kosten != null) setKosten(String(r.kosten));
      if (typeof r.bundesland === 'string') setBundesland(r.bundesland);
      if (typeof r.klimaBonus === 'boolean') setKlimaBonus(r.klimaBonus);
      if (typeof r.effizienzBonus === 'boolean') setEffizienzBonus(r.effizienzBonus);
      if (typeof r.einkommensBonus === 'boolean') setEinkommensBonus(r.einkommensBonus);
      if (typeof r.isfp === 'boolean') setIsfp(r.isfp);
      if (typeof r.selbstnutzer === 'boolean') setSelbstnutzer(r.selbstnutzer);
    },
  });



  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Förderrechner Sanierung 2026 – BAFA & KfW-Zuschüsse</title>
        <meta name="description" content="Sanierungs-Zuschüsse Rechner: Förderung und Eigenanteil für Heizung, Fenster und Dämmung schätzen. Förderkosten berechnen mit BAFA, KfW und iSFP-Bonus." />
        <link rel="canonical" href="https://sanierenundsparen.de/foerderrechner" />
        <meta property="og:title" content="Förderrechner Sanierung 2026 – BAFA & KfW-Zuschüsse" />
        <meta property="og:description" content="Sanierungs-Zuschüsse Rechner: Förderung und Eigenanteil für Heizung, Fenster und Dämmung schätzen. Förderkosten berechnen mit BAFA, KfW und iSFP-Bonus." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://sanierenundsparen.de/foerderrechner" />
        <meta name="twitter:title" content="Förderrechner Sanierung 2026 – BAFA & KfW-Zuschüsse" />
        <meta name="twitter:description" content="Sanierungs-Zuschüsse Rechner: Förderung und Eigenanteil für Heizung, Fenster und Dämmung schätzen. Förderkosten berechnen mit BAFA, KfW und iSFP-Bonus." />
      </Helmet>
      <CalculatorHero
        icon={Euro}
        title="Förderrechner Sanierung"
        subtitle="Schätze deinen Zuschuss aus Bundes- und Landesprogrammen in unter einer Minute. Werte sind Richtwerte gemäß BEG-EM und können je nach Antrag abweichen."
        gradient="from-emerald-600 to-green-500"
        breadcrumbs={[
          { label: 'Rechner', to: '/rechner' },
          { label: 'Förderrechner' },
        ]}
      />
      <main id="rechner" tabIndex={-1} className="scroll-mt-24">
        <div className="container max-w-4xl mx-auto px-4 py-8">

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Deine Eingaben</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="flex items-center gap-1">
                    <Label>Maßnahme</Label>
                    <InfoHint label="Was bedeutet die Auswahl der Maßnahme?">{hint('massnahme')}</InfoHint>
                  </div>
                  <Select value={massnahme} onValueChange={(v) => setMassnahme(v as MassnahmeId)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MASSNAHMEN.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <Label htmlFor={kostenId}>Investitionskosten (EUR)</Label>
                    <InfoHint label="Welche Kosten sind förderfähig?">{hint('investitionskosten')}</InfoHint>
                  </div>
                  <Input id={kostenId} type="number" min={0} value={kosten} onChange={(e) => setKosten(e.target.value)} />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <Label>Bundesland</Label>
                    <InfoHint label="Wozu dient die Auswahl des Bundeslands?">{hint('regional')}</InfoHint>
                  </div>
                  <Select value={bundesland} onValueChange={(v) => setBundesland(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BUNDESLAENDER.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3 pt-2 border-t">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <Label htmlFor="selbst">Selbstnutzer (Wohneigentum)</Label>
                      <InfoHint label="Wer gilt als Selbstnutzer?">{hint('selbstnutzer')}</InfoHint>
                    </div>
                    <Switch id="selbst" checked={selbstnutzer} onCheckedChange={setSelbstnutzer} />
                  </div>
                  {result.isHeizung && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <Label htmlFor="klima">Klimageschwindigkeitsbonus (+20 %)</Label>
                          <InfoHint label="Was ist der Klimageschwindigkeitsbonus?">{hint('klimabonus')}</InfoHint>
                        </div>
                        <Switch id="klima" checked={klimaBonus} onCheckedChange={setKlimaBonus} />
                      </div>
                      {massnahme === 'waermepumpe' && (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 min-w-0">
                            <Label htmlFor="eff">Effizienzbonus Sole/Wasser (+5 %)</Label>
                            <InfoHint label="Was ist der Effizienzbonus?">{hint('effizienzbonus')}</InfoHint>
                          </div>
                          <Switch id="eff" checked={effizienzBonus} onCheckedChange={setEffizienzBonus} />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <Label htmlFor="eink">Einkommensbonus (zvE ≤ 40.000 €/a, +30 %)</Label>
                          <InfoHint label="Was ist der Einkommensbonus?">{hint('einkommensbonus')}</InfoHint>
                        </div>
                        <Switch id="eink" checked={einkommensBonus} onCheckedChange={setEinkommensBonus} />
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <Label htmlFor="isfp">iSFP vorhanden (+5 %, nur Hülle)</Label>
                      <InfoHint label="Was ist ein iSFP?">{hint('isfp')}</InfoHint>
                    </div>
                    <Switch id="isfp" checked={isfp} onCheckedChange={setIsfp} />
                  </div>
                </div>

              </CardContent>
            </Card>

            <Card className="border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" /> Geschätzte Förderung 2026
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center py-6 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10">
                  <div className="text-sm text-muted-foreground mb-1">Gesamter Zuschuss</div>
                  <div className="text-4xl font-bold text-emerald-600">{formatEuro(result.gesamt)}</div>
                  <div className="text-sm text-muted-foreground mt-2">≙ {result.prozent}% der förderfähigen Kosten</div>
                </div>
                <dl className="text-sm space-y-2">
                  <div className="flex justify-between gap-2"><dt>Investition</dt><dd className="font-medium">{formatEuro(result.investition)}</dd></div>
                  <div className="flex justify-between gap-2">
                    <dt className="flex items-center gap-1">
                      Förderfähig (Deckel)
                      <InfoHint label="Was bedeutet der Kostendeckel?">{hint('kostendeckel')}</InfoHint>
                    </dt>
                    <dd>{formatEuro(result.foerderfaehig)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="flex items-center gap-1">
                      BAFA / KfW Zuschuss
                      <InfoHint label="Wer zahlt BAFA- und KfW-Zuschüsse?">{hint('bafa-kfw')}</InfoHint>
                    </dt>
                    <dd>{formatEuro(result.bafaZuschuss)}</dd>
                  </div>
                  {result.emZuschlag > 0 && (
                    <div className="flex justify-between gap-2">
                      <dt className="flex items-center gap-1">
                        Emissionsminderungs-Zuschlag
                        <InfoHint label="Was ist der Emissionsminderungs-Zuschlag?">{hint('em-zuschlag')}</InfoHint>
                      </dt>
                      <dd>{formatEuro(result.emZuschlag)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <dt className="flex items-center gap-1">
                      Regional ({bundesland})
                      <InfoHint label="Was ist der regionale Top-up?">{hint('regional')}</InfoHint>
                    </dt>
                    <dd>{formatEuro(result.regional)}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t pt-2">
                    <dt className="font-semibold flex items-center gap-1">
                      Eigenanteil
                      <InfoHint label="Was ist der Eigenanteil?">{hint('eigenanteil')}</InfoHint>
                    </dt>
                    <dd className="font-semibold">{formatEuro(result.eigen)}</dd>
                  </div>
                </dl>
                {result.foerderfaehig < result.investition && (
                  <div className="flex gap-2 text-xs bg-amber-500/10 text-amber-900 dark:text-amber-200 p-3 rounded-lg">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Ihre Investition liegt über dem Kostendeckel von {formatEuro(result.foerderfaehig)}.
                      Die {formatEuro(result.investition - result.foerderfaehig)} darüber werden nicht bezuschusst
                      und erhöhen den Eigenanteil in voller Höhe.
                    </span>
                  </div>
                )}
                <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <strong>Hinweis:</strong> {result.m.hint}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" size="sm"><a href="/foerdermittel"><Euro className="w-4 h-4 mr-1" /> Programme</a></Button>
                  <Button asChild size="sm">
                    <a href={`/roi-rechner?investition=${Math.round(result.investition)}&foerderung=${Math.round(result.gesamt)}`}>
                      Wann rechnet's sich? <ArrowRight className="w-4 h-4 ml-1" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            <ShareResults calculatorType="foerder" results={result} inputs={result.inputs} />
            <ResultsPDFExport calculatorType="foerder" results={result} />
          </div>

          <section aria-labelledby="sanierungs-zuschuesse" className="mt-10 border-t pt-8">
            <h2 id="sanierungs-zuschuesse" className="text-2xl font-bold text-foreground">Sanierungs-Zuschüsse und Eigenanteil berechnen</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Was bleibt von den Sanierungskosten nach der Förderung? Der Förderrechner Sanierung
              schätzt Zuschüsse für Heizung, Fenster, Dämmung und Lüftung anhand deiner
              Investitionskosten, ausgewählten Boni und des Bundeslands. Das Ergebnis trennt
              förderfähige Kosten, Zuschuss und verbleibenden Eigenanteil.
            </p>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Die regionalen Beträge sind pauschale Schätzwerte, keine bestätigte Förderzusage.
              Ob ein Programm zu deinem Vorhaben passt und mit anderen Zuschüssen kombinierbar ist,
              musst du vor dem Antrag prüfen.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild variant="outline"><Link to="/foerdermittel/regional">Regionale Förderprogramme <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button asChild variant="outline"><Link to="/kostenrechner">Sanierungskosten schätzen <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              <Button asChild variant="outline"><Link to="/foerderrechner-sanierung">Förderrechner: Vorbereitung & FAQ <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          </section>

          <CalculatorFaqSection
            faqKey="foerderrechner"
            calculatorType="foerder"
            title="Förderrechner Sanierung"
            description="Zuschüsse und Eigenanteil für Heizung, Fenster und Dämmung schätzen – mit BAFA, KfW, iSFP-Bonus und regionalen Richtwerten."
            heading="FAQ zum Förderrechner Sanierung"
            className="border-y border-border py-6"
            breadcrumbs={[
              { name: 'Start', url: 'https://sanierenundsparen.de/' },
              { name: 'Rechner & Tools', url: 'https://sanierenundsparen.de/rechner' },
              { name: 'Förderrechner Sanierung', url: 'https://sanierenundsparen.de/foerderrechner' },
            ]}
          />

          <Accordion type="single" collapsible className="mt-8">
            <AccordionItem value="methodik">
              <AccordionTrigger className="text-base font-semibold">Wie wird gerechnet?</AccordionTrigger>
              <AccordionContent className="space-y-3 text-sm text-muted-foreground">
                <pre className="bg-muted/50 rounded p-3 text-xs text-foreground whitespace-pre-wrap font-mono">
Förderfähig = min(Investition, Kostendeckel)
Fördersatz  = Grundförderung + Boni (gedeckelt)
Zuschuss    = Förderfähig × Fördersatz + Zuschläge + regionaler Top-up
Eigenanteil = Investition − Zuschuss
                </pre>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>Kostendeckel:</strong> Heizung 30.000 €/WE, Hülle 30.000 € bzw. 60.000 € mit iSFP.</li>
                  <li><strong>Boni:</strong> Klimageschwindigkeit (+20 %), Effizienz (+5 %), Einkommen (+30 %), iSFP (+5 %, nur Hülle).</li>
                  <li><strong>Maximalsätze:</strong> Heizung 70 %, Hülle 20 % – höhere Bonus-Summen werden gekappt.</li>
                  <li><strong>Regionale Top-ups</strong> sind Durchschnittswerte je Bundesland und ersetzen keine Programmprüfung.</li>
                </ul>
                <p className="text-xs">Richtwerte nach BEG-EM 2026 – der Bewilligungsbescheid kann abweichen.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="begriffe">
              <AccordionTrigger className="text-base font-semibold">Begriffe kurz erklärt</AccordionTrigger>
              <AccordionContent className="space-y-4 text-sm text-muted-foreground">
                <dl className="space-y-4">
                  {FOERDER_BEGRIFFE.map((b) => (
                    <div key={b.id}>
                      <dt className="font-semibold text-foreground">{b.term}</dt>
                      <dd className="mt-1">{b.long}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild variant="outline" size="sm"><Link to="/glossar">Zum großen Sanierungs-Glossar</Link></Button>
                  <Button asChild variant="outline" size="sm"><Link to="/foerdermittel/regional">Regionale Förderprogramme</Link></Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Helmet>
            <script type="application/ld+json">
              {JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'DefinedTermSet',
                name: 'Förderbegriffe der energetischen Sanierung',
                url: 'https://sanierenundsparen.de/foerderrechner',
                hasDefinedTerm: FOERDER_BEGRIFFE.map((b) => ({
                  '@type': 'DefinedTerm',
                  name: b.term,
                  description: b.long,
                })),
              })}
            </script>
          </Helmet>




          <RelatedCalculators
            topics={['foerderung', 'kosten', 'heizung', 'modernisierung']}
            excludeIds={['foerderrechner']}
            className="mt-12 -mx-4"
          />

          <CalculatorHowToSection howToKey="foerderrechner" url="https://sanierenundsparen.de/foerderrechner" />

        </div>
      </main>
    </div>
  );
};

export default FoerderrechnerPage;
