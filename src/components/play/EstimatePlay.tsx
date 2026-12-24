import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { estimatePoints, type EstimatePlay as EstimateData } from '../../../supabase/functions/_shared/playModules';
import { GameResult, Progress, useStepFocus } from './parts';

const VERDICT = ['Das war ein Schuss ins Blaue.', 'Grobe Richtung stimmt.', 'Gut geschätzt!', 'Volltreffer!'];
const format = (value: number, unit: string) => `${value.toLocaleString('de-DE')} ${unit}`;

const middle = (item: EstimateData['items'][number]) =>
  item.min + Math.round((item.max - item.min) / 2 / item.step) * item.step;

const EstimatePlay = ({ play, onRestart }: { play: EstimateData; onRestart: () => void }) => {
  const inputId = useId();
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(() => middle(play.items[0]));
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const focusRef = useStepFocus<HTMLDivElement>(`${index}-${revealed}`);
  const total = play.items.length;
  const item = play.items[index];

  if (!item) {
    return (
      <div ref={focusRef} tabIndex={-1} className="outline-none">
        <GameResult headline={`${score} von ${total * 3} Punkten`} onRestart={onRestart}>
          {score >= total * 2.4
            ? 'Beeindruckend. Dir macht so schnell kein Kostenvoranschlag etwas vor.'
            : score >= total * 1.2
              ? 'Solides Gefühl für Zahlen. Bei größeren Projekten hilft trotzdem ein Rechner.'
              : 'Genau deshalb gibt es Rechner. Das Bauchgefühl hatte heute frei.'}
        </GameResult>
      </div>
    );
  }

  const points = estimatePoints(item, guess);
  const position = (value: number) => `${((value - item.min) / (item.max - item.min)) * 100}%`;

  return (
    <div>
      <Progress current={index + 1} total={total} points={`${score} ${score === 1 ? 'Punkt' : 'Punkte'}`} />
      <div ref={focusRef} tabIndex={-1} className="outline-none">
        <label htmlFor={inputId} className="block text-xl font-semibold leading-snug text-foreground">
          {item.question}
        </label>
        <p className="mt-4 text-3xl font-bold tabular-nums text-primary">{format(guess, item.unit)}</p>
        {revealed ? (
          <div className="mt-3 animate-fade-in motion-reduce:animate-none">
            <div className="relative h-3 rounded-full bg-muted" aria-hidden="true">
              <span
                className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background"
                style={{ left: position(guess) }}
              />
              <span
                className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
                style={{ left: position(item.answer) }}
              />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Kreis: deine Schätzung, Punkt: Lösung</p>
            <p className="mt-4 font-bold text-foreground">
              {VERDICT[points]} Die Lösung: {format(item.answer, item.unit)}. {points}{' '}
              {points === 1 ? 'Punkt' : 'Punkte'}.
            </p>
            <p className="mt-2 leading-relaxed text-foreground">{item.explanation}</p>
            <Button
              className="mt-5 min-h-11"
              onClick={() => {
                const following = play.items[index + 1];
                if (following) setGuess(middle(following));
                setIndex(index + 1);
                setRevealed(false);
              }}
            >
              {index + 1 < total ? 'Nächste Frage' : 'Ergebnis ansehen'}
            </Button>
          </div>
        ) : (
          <>
            <input
              id={inputId}
              type="range"
              min={item.min}
              max={item.max}
              step={item.step}
              value={guess}
              aria-valuetext={format(guess, item.unit)}
              onChange={(e) => setGuess(Number(e.target.value))}
              className="mt-2 h-11 w-full cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-sm text-muted-foreground" aria-hidden="true">
              <span>{format(item.min, item.unit)}</span>
              <span>{format(item.max, item.unit)}</span>
            </div>
            <Button
              className="mt-5 min-h-11"
              onClick={() => {
                setScore((s) => s + points);
                setRevealed(true);
              }}
            >
              Schätzung abgeben
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default EstimatePlay;
