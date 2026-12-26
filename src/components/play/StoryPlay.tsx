import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  StoryChoice,
  StoryMeter,
  StoryPlay as StoryData,
} from '../../../supabase/functions/_shared/playModules';
import { GameResult, useStepFocus } from './parts';
import { shuffled } from '@/lib/shuffledOrder';
import { applyEffects, meterText } from '@/lib/storyMeters';

const RATING = {
  gut: 'Bestes Ende gefunden',
  mittel: 'Ganz ordentlich, da geht noch mehr',
  schwach: 'Lehrreich gescheitert',
} as const;

const Meter = ({ meter, value, change }: { meter: StoryMeter; value: number; change: number }) => {
  const scale = meter.unit === '€' ? Math.max(meter.start, 1) : 100;
  const width = Math.max(0, Math.min(100, (value / scale) * 100));
  const good = meter.better === 'high' ? change > 0 : change < 0;
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{meter.label}</dt>
      <dd className="mt-0.5">
        <span className={`font-bold tabular-nums ${value < 0 ? 'text-red-700 dark:text-red-400' : 'text-foreground'}`}>
          {meterText(meter, value)}
        </span>
        {change !== 0 && (
          <span
            className={`block text-xs font-semibold tabular-nums ${
              good ? 'text-primary' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {change > 0 ? '+' : '−'}
            {meterText(meter, Math.abs(change))}
          </span>
        )}
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${width}%` }}
          />
        </span>
      </dd>
    </div>
  );
};

const StoryPlay = ({ play, onRestart }: { play: StoryData; onRestart: () => void }) => {
  const [sceneId, setSceneId] = useState(play.start);
  const [picked, setPicked] = useState<StoryChoice | null>(null);
  const [values, setValues] = useState(() => Object.fromEntries(play.meters.map((m) => [m.id, m.start])));
  const [before, setBefore] = useState(values);
  const focusRef = useStepFocus<HTMLDivElement>(`${sceneId}-${picked?.label ?? ''}`);

  const scene = play.scenes.find((s) => s.id === sceneId)!;
  // Authors tend to write the best choice first, so its position must not give it away.
  const choices = useMemo(() => shuffled(scene.choices), [scene]);
  const ended = scene.choices.length === 0;
  const endings = play.scenes.filter((s) => s.choices.length === 0).length;

  const choose = (choice: StoryChoice) => {
    setBefore(values);
    setValues(applyEffects(play.meters, values, choice.effects));
    setPicked(choice);
  };
  const next = () => {
    if (!picked) return;
    setSceneId(picked.next);
    setPicked(null);
    setBefore(values);
  };

  return (
    <div>
      <dl
        className="mb-6 grid gap-4"
        style={{ gridTemplateColumns: `repeat(${play.meters.length}, minmax(0, 1fr))` }}
      >
        {play.meters.map((m) => (
          <Meter key={m.id} meter={m} value={values[m.id]} change={values[m.id] - before[m.id]} />
        ))}
      </dl>

      <div ref={focusRef} tabIndex={-1} className="outline-none">
        {picked ? (
          <div className="animate-fade-in motion-reduce:animate-none">
            <p className="text-sm text-muted-foreground">Deine Wahl: {picked.label}</p>
            <p className="mt-2 text-lg leading-relaxed text-foreground">{picked.feedback}</p>
            <Button className="mt-5 min-h-11" onClick={next}>
              Weiter
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <div className="animate-fade-in motion-reduce:animate-none">
            <h4 className="text-lg font-bold text-foreground">{scene.title}</h4>
            <p className="mt-2 leading-relaxed text-foreground">{scene.text}</p>
            {ended ? (
              <div className="mt-6 rounded-xl bg-secondary p-5">
                <GameResult headline={RATING[scene.rating ?? 'mittel']} onRestart={onRestart}>
                  Die Geschichte hat {endings} verschiedene Enden. Triff beim nächsten Mal andere Entscheidungen.
                </GameResult>
              </div>
            ) : (
              <div className="mt-5 grid gap-3">
                {choices.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => choose(c)}
                    className="min-h-12 rounded-xl border border-border bg-background px-4 py-3 text-left font-medium text-foreground transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryPlay;
