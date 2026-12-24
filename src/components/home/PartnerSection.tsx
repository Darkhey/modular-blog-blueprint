import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import thermoflocImage from '@/assets/thermofloc-einblasdaemmung.jpg';

const PartnerSection = () => (
  <section aria-labelledby="partner-title" className="bg-background">
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      <h2 id="partner-title" className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
        Unsere Partner
      </h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <article className="reveal grid overflow-hidden rounded-3xl bg-secondary sm:grid-cols-2 lg:col-span-3">
          <img
            src={thermoflocImage}
            alt="Fachhandwerker bringt Zellulose-Einblasdämmung in eine Holzbalkendecke ein"
            width={1600}
            height={1024}
            loading="lazy"
            className="h-full max-h-72 w-full object-cover sm:max-h-none"
          />
          <div className="flex flex-col p-6 sm:p-8">
            <h3 className="font-display text-2xl font-bold text-primary">Thermofloc</h3>
            <p className="mt-3 text-muted-foreground">
              Zelluloseflocken aus recyceltem Zeitungspapier, vom Fachbetrieb fugenarm eingeblasen: für
              Dachschrägen, Holzbalkendecken und Hohlräume im Bestand.
            </p>
            <div className="mt-auto flex flex-col items-start gap-1 pt-6">
              <Link
                to="/blog/einblasdaemmung-thermoflock-ratgeber-2025"
                className="inline-flex min-h-[44px] items-center font-semibold text-primary underline underline-offset-4 hover:text-terra"
              >
                Ratgeber Einblasdämmung
              </Link>
              <a
                href="https://www.thermofloc.com/de/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-medium text-primary underline underline-offset-4 hover:text-terra"
              >
                thermofloc.com <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        <article className="reveal flex flex-col rounded-3xl bg-secondary p-6 sm:p-8 lg:col-span-2">
          <p className="font-medium text-terra">Fachbetrieb des Monats</p>
          <h3 className="mt-1 font-display text-2xl font-bold text-primary">Energie-Wände.de</h3>
          <p className="mt-3 text-muted-foreground">
            Spezialist für energetische Sanierung und Fassadendämmung: Wärmedämmverbundsysteme,
            Fassadengestaltung und Energieberatung, von der Planung bis zur Umsetzung.
          </p>
          <a
            href="https://www.energie-wände.de"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex min-h-[44px] items-center gap-1 self-start pt-6 font-semibold text-primary underline underline-offset-4 hover:text-terra"
          >
            energie-wände.de <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </article>
      </div>
    </div>
  </section>
);

export default PartnerSection;
