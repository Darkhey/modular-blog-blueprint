import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ENERGY_CLASSES, renovationSteps, UNRENOVATED_CLASS } from '@/data/renovationSteps';
import HouseScene from './HouseScene';

// Grün nach Rot, angelehnt an die Skala im Energieausweis
const CLASS_COLORS = ['#2c8a4b', '#4d9c45', '#86ad3d', '#bdb83b', '#dcb437', '#dc9736', '#d17434', '#bf5031', '#a1352c'];

const EnergyScale = ({ value }: { value: string }) => (
  <div
    role="img"
    aria-label={`Energieklasse des Beispielhauses: ${value}`}
    className="flex items-end gap-0.5"
  >
    {ENERGY_CLASSES.map((c, i) => (
      <span
        key={c}
        style={{ backgroundColor: CLASS_COLORS[i] }}
        className={cn(
          'flex w-6 items-center justify-center rounded-sm font-display text-xs font-bold transition-all duration-700 sm:w-8 sm:text-sm',
          c === value ? 'h-9 opacity-100 sm:h-12 sm:text-lg' : 'h-5 text-transparent opacity-40 sm:h-6',
          c === value && (i > 1 && i < 7 ? 'text-[#1d2a22]' : 'text-white'),
        )}
      >
        {c}
      </span>
    ))}
  </div>
);

const HouseStory = () => {
  const [step, setStep] = useState(0);
  const chapters = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    // Der Abschnitt, der die Linie bei 62 % der Fensterhöhe kreuzt, bestimmt das Haus.
    const observer = new IntersectionObserver(
      (entries) => {
        const active = entries.find((e) => e.isIntersecting);
        if (active) setStep(Number((active.target as HTMLElement).dataset.step));
      },
      { rootMargin: '-62% 0px -37% 0px' },
    );
    chapters.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const register = (i: number) => (el: HTMLElement | null) => {
    chapters.current[i] = el;
  };
  const energyClass = step === 0 ? UNRENOVATED_CLASS : renovationSteps[step - 1].energyClass;

  return (
    <section aria-labelledby="home-title" className="relative bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-12 lg:px-8">
        <div
          ref={register(0)}
          data-step={0}
          className="flex flex-col justify-center pb-6 pt-10 lg:min-h-[calc(100vh-4rem)] lg:py-16"
        >
          <h1
            id="home-title"
            className="font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-primary sm:text-6xl xl:text-7xl"
          >
            Ihr Haus sanieren, Schritt für Schritt.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Womit anfangen, was kostet es, und was zahlt der Staat dazu? Scrollen Sie durch eine
            Sanierung und rechnen Sie jeden Schritt für Ihr Haus aus.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="#foerderung"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-terra px-6 font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-100"
            >
              Zuschuss berechnen
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/blog"
              className="inline-flex min-h-[48px] items-center font-semibold text-primary underline decoration-terra decoration-2 underline-offset-8 hover:decoration-4"
            >
              Ratgeber lesen
            </Link>
          </div>
        </div>

        <div className="sticky top-16 z-10 -mx-4 bg-background px-4 sm:-mx-6 sm:px-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:h-[calc(100vh-4rem)] lg:self-start lg:px-0 lg:py-6">
          <div className="house-stage relative h-[40svh] min-h-[280px] overflow-hidden rounded-3xl lg:h-full" data-step={step}>
            <div className="absolute inset-0 pt-14 lg:pt-16">
              <HouseScene step={step} />
            </div>
            <div className="absolute left-4 top-4 lg:left-6 lg:top-6">
              <EnergyScale value={energyClass} />
              <p className="mt-1.5 text-xs font-medium text-primary/80">Vereinfachtes Beispiel</p>
            </div>
          </div>
        </div>

        <ol className="lg:col-start-1 lg:row-start-2">
          {renovationSteps.map((s, i) => (
            <li
              key={s.id}
              ref={register(i + 1)}
              data-step={i + 1}
              className="flex min-h-[52svh] flex-col justify-center py-10 lg:min-h-[86vh]"
            >
              <p className="flex items-center gap-3 font-semibold text-terra">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-terra font-display text-lg leading-none">
                  {i + 1}
                </span>
                {s.part}
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl lg:text-5xl">
                {s.title}
              </h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">{s.text}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  to={s.calculator.to}
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground"
                >
                  {s.calculator.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link
                  to={s.guide.to}
                  className="inline-flex min-h-[44px] items-center font-medium text-primary underline underline-offset-4 hover:text-terra"
                >
                  {s.guide.label}
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HouseStory;
