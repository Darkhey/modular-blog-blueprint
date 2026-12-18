import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, CheckCircle2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { foerderrechnerSanierung as content, foerderrechnerSanierungSchema } from '@/data/foerderrechnerSanierung';

export default function FoerderrechnerSanierungPage() {
  const url = `https://sanierenundsparen.de${content.path}`;
  return (
    <div className="bg-background">
      <Helmet>
        <title>{content.title}</title>
        <meta name="description" content={content.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={content.title} />
        <meta property="og:description" content={content.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content={content.title} />
        <meta name="twitter:description" content={content.description} />
        <script type="application/ld+json">{JSON.stringify(foerderrechnerSanierungSchema)}</script>
      </Helmet>
      <section className="border-b border-border bg-gradient-to-br from-primary/10 via-background to-secondary/20">
        <div className="container max-w-5xl mx-auto px-4 py-12 md:py-16">
          <nav aria-label="Brotkrümelnavigation" className="mb-8 text-sm text-muted-foreground flex flex-wrap gap-2">
            <Link to="/">Start</Link><span aria-hidden="true">/</span><Link to="/rechner">Rechner</Link><span aria-hidden="true">/</span><span>Förderrechner Sanierung: Überblick</span>
          </nav>
          <div className="inline-flex items-center gap-2 text-primary font-medium mb-4"><Calculator className="h-5 w-5" aria-hidden="true" /> Zuschüsse verstehen · Sanierung vorbereiten</div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Förderrechner Sanierung</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">{content.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/foerderrechner#rechner">Förderung jetzt berechnen <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
            <Button asChild size="lg" variant="outline"><a href="#faq">Fragen zur Förderung</a></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Kostenlos · Ohne Anmeldung · Unverbindliche Schätzung</p>
        </div>
      </section>
      <div className="container max-w-5xl mx-auto px-4 py-12 space-y-12">
        <section aria-labelledby="vorbereitung">
          <h2 id="vorbereitung" className="text-2xl font-bold">In drei Schritten zum Sanierungs-Zuschüsse Rechner</h2>
          <div className="grid md:grid-cols-3 gap-5 mt-6">
            {content.steps.map((step, i) => <Card key={step.title}><CardHeader><span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-bold text-primary mb-2">{i + 1}</span><CardTitle className="text-lg">{step.title}</CardTitle></CardHeader><CardContent className="text-muted-foreground leading-relaxed">{step.text}</CardContent></Card>)}
          </div>
        </section>
        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8" aria-labelledby="grenzen">
          <h2 id="grenzen" className="flex items-center gap-2 text-2xl font-bold"><Info className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" /> Was die Schätzung nicht ersetzt</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">Ein rechnerischer Zuschuss ist keine Bewilligung. Regionale Werte sind pauschale Schätzungen; Programme können andere Voraussetzungen und Kombinationen vorsehen. Prüfe die aktuellen Bedingungen direkt bei BAFA, KfW oder deiner Landesförderbank, bevor du Verträge abschließt oder Arbeiten beginnen lässt.</p>
          <div className="mt-5 flex flex-wrap gap-4"><Link className="text-primary underline underline-offset-4" to="/foerdermittel/regional">Förderstellen im Bundesland finden</Link><Link className="text-primary underline underline-offset-4" to="/kostenrechner">Sanierungskosten zuerst schätzen</Link></div>
        </section>
        <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24">
          <h2 id="faq-heading" className="text-2xl font-bold">FAQ: Förderrechner Sanierung</h2>
          <div className="mt-6 space-y-4">
            {content.faqs.map(f => <article key={f.question} className="rounded-xl border border-border p-5 md:p-6"><h3 className="font-semibold text-lg">{f.question}</h3><p className="mt-3 text-muted-foreground leading-relaxed">{f.answer}</p></article>)}
          </div>
        </section>
        <section className="text-center rounded-2xl border border-border p-8">
          <CheckCircle2 className="h-8 w-8 mx-auto text-primary" aria-hidden="true" />
          <h2 className="mt-3 text-2xl font-bold">Deine Sanierung mit Förderung planen</h2>
          <p className="mt-3 mb-6 text-muted-foreground">Starte mit einer Maßnahme und vergleiche Zuschuss und Eigenanteil.</p>
          <Button asChild size="lg"><Link to="/foerderrechner#rechner">Zum Förderrechner <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
        </section>
      </div>
    </div>
  );
}
