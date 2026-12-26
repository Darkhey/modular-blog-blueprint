import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { calculatorsCatalog } from '@/data/calculatorsCatalog';

// Der Förderrechner steht bereits direkt darüber.
const FEATURED_IDS = ['kostenrechner', 'heizkostenrechner', 'daemmungsrechner', 'solarrechner', 'rechner-vergleich'];

const CalculatorList = () => {
  const featured = FEATURED_IDS.flatMap((id) => calculatorsCatalog.find((c) => c.id === id) ?? []);

  return (
    <section aria-labelledby="rechner-title" className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="rechner-title" className="font-display text-4xl font-bold leading-tight tracking-tight text-primary sm:text-5xl">
            Rechnen, bevor der Handwerker kommt
          </h2>
          <p className="mt-4 max-w-sm text-lg text-muted-foreground">
            Alle Rechner sind kostenlos und laufen ohne Anmeldung.
          </p>
          <Link
            to="/rechner"
            className="group mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-primary underline decoration-terra decoration-2 underline-offset-8"
          >
            Alle {calculatorsCatalog.length} Rechner ansehen
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <ul className="border-t border-border">
          {featured.map((c) => (
            <li key={c.id} className="reveal border-b border-border">
              <Link
                to={c.route}
                className="group relative flex items-center gap-5 overflow-hidden px-2 py-6 transition-colors duration-300 hover:text-primary-foreground focus-visible:text-primary-foreground sm:px-5"
              >
                <span
                  className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100"
                  aria-hidden="true"
                />
                <c.icon
                  className="relative h-8 w-8 shrink-0 text-terra transition-colors duration-300 group-hover:text-sun group-focus-visible:text-sun"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span className="relative min-w-0 flex-1">
                  <span className="block font-display text-xl font-bold sm:text-2xl">{c.title}</span>
                  <span className="mt-1 block text-muted-foreground transition-colors duration-300 group-hover:text-primary-foreground/80 group-focus-visible:text-primary-foreground/80">
                    {c.description}
                  </span>
                </span>
                <ArrowUpRight
                  className="relative h-6 w-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default CalculatorList;
