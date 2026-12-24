import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';
import { berechneFoerderung, type MassnahmeId } from '@/lib/foerderung';
import { inputsToQuery } from '@/lib/shareableInputs';
import { cn } from '@/lib/utils';

const OPTIONS: { id: MassnahmeId; label: string; cost: number }[] = [
  { id: 'waermepumpe', label: 'Wärmepumpe', cost: 30000 },
  { id: 'daemmung', label: 'Dämmung', cost: 25000 },
  { id: 'fenster', label: 'Fenster', cost: 15000 },
];
const MIN = 5000;
const MAX = 60000;

const euro = (n: number) =>
  n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const FundingPreview = () => {
  const costId = useId();
  const bonusId = useId();
  const [massnahme, setMassnahme] = useState<MassnahmeId>('waermepumpe');
  const [cost, setCost] = useState(OPTIONS[0].cost);
  const [bonus, setBonus] = useState(true);

  const isHeating = massnahme === 'waermepumpe';
  const inputs = isHeating
    ? { massnahme, selbstnutzer: bonus, klimaBonus: bonus }
    : { massnahme, selbstnutzer: true, isfp: bonus };
  const result = berechneFoerderung({ ...inputs, investition: cost });

  const grant = useAnimatedNumber(result.gesamt);
  const own = useAnimatedNumber(result.eigen);
  const share = cost > 0 ? (result.gesamt / cost) * 100 : 0;

  return (
    <section id="foerderung" aria-labelledby="foerderung-title" className="scroll-mt-16 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <h2 id="foerderung-title" className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Was zahlt der Staat dazu?
          </h2>
          <p className="mt-4 max-w-md text-lg text-primary-foreground/80">
            Drei Angaben genügen für eine erste Schätzung der Bundesförderung.
          </p>

          <fieldset className="mt-8">
            <legend className="mb-3 font-semibold">Was haben Sie vor?</legend>
            <div className="flex flex-wrap gap-2">
              {OPTIONS.map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'flex min-h-[44px] cursor-pointer items-center rounded-full border px-5 font-medium transition-colors focus-within:ring-2 focus-within:ring-sun',
                    massnahme === o.id
                      ? 'border-sun bg-sun text-[#1d2a22]'
                      : 'border-primary-foreground/40 hover:border-primary-foreground',
                  )}
                >
                  <input
                    type="radio"
                    name="massnahme"
                    className="sr-only"
                    checked={massnahme === o.id}
                    onChange={() => {
                      setMassnahme(o.id);
                      setCost(o.cost);
                    }}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor={costId} className="font-semibold">Geplante Kosten</label>
              <output htmlFor={costId} className="font-display text-2xl font-bold tabular-nums">{euro(cost)}</output>
            </div>
            <input
              id={costId}
              type="range"
              min={MIN}
              max={MAX}
              step={1000}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              aria-valuetext={euro(cost)}
              className="mt-3 h-11 w-full cursor-pointer accent-[hsl(var(--sun))]"
            />
          </div>

          <div className="mt-6 flex items-center gap-4">
            <Switch
              id={bonusId}
              checked={bonus}
              onCheckedChange={setBonus}
              className="data-[state=checked]:bg-sun data-[state=unchecked]:bg-primary-foreground/30"
            />
            <label htmlFor={bonusId} className="cursor-pointer">
              {isHeating
                ? 'Ich wohne selbst im Haus und ersetze eine alte Heizung'
                : 'Es gibt einen individuellen Sanierungsfahrplan (iSFP)'}
            </label>
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-3xl bg-background p-6 text-foreground sm:p-10">
          <p className="font-semibold text-muted-foreground">Möglicher Zuschuss</p>
          <p className="font-display text-6xl font-extrabold tracking-tight text-terra tabular-nums sm:text-7xl" aria-hidden="true">
            {euro(grant)}
          </p>
          <p className="sr-only" aria-live="polite">
            Möglicher Zuschuss {euro(result.gesamt)}, Eigenanteil {euro(result.eigen)}
          </p>

          <div className="mt-6 h-4 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
            <div
              className="h-full w-full origin-left rounded-full bg-terra transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${share / 100})` }}
            />
          </div>
          <dl className="mt-4 flex flex-wrap justify-between gap-x-8 gap-y-2">
            <div>
              <dt className="text-sm text-muted-foreground">Fördersatz</dt>
              <dd className="font-display text-2xl font-bold">{result.prozent} %</dd>
            </div>
            <div className="text-right">
              <dt className="text-sm text-muted-foreground">Ihr Eigenanteil</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">{euro(own)}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            {result.foerderfaehig < cost && `Gefördert werden hier höchstens ${euro(result.foerderfaehig)} der Kosten. `}
            Unverbindliche Schätzung nach BEG 2026, ohne Landesprogramme. Den Antrag stellen Sie,
            bevor die Arbeiten beginnen.
          </p>
          <Link
            to={`/foerderrechner?${inputsToQuery({ ...inputs, kosten: cost })}`}
            className="group mt-6 inline-flex min-h-[48px] items-center gap-2 self-start rounded-full bg-primary px-6 font-semibold text-primary-foreground"
          >
            Genau berechnen
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FundingPreview;
