import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { OrderPlay as OrderData } from '../../../supabase/functions/_shared/playModules';
import { shuffledOrder } from '@/lib/shuffledOrder';
import { GameResult, useStepFocus } from './parts';

const OrderPlay = ({ play, onRestart }: { play: OrderData; onRestart: () => void }) => {
  const [order, setOrder] = useState(() => shuffledOrder(play.items.length));
  const [checked, setChecked] = useState(false);
  const [moved, setMoved] = useState('');
  const focusRef = useStepFocus<HTMLDivElement>(checked);

  const move = (from: number, to: number) => {
    const nextOrder = [...order];
    [nextOrder[from], nextOrder[to]] = [nextOrder[to], nextOrder[from]];
    setOrder(nextOrder);
    setMoved(`${play.items[order[from]].label}: jetzt Platz ${to + 1}`);
  };

  if (checked) {
    const right = order.filter((item, i) => item === i).length;
    return (
      <div ref={focusRef} tabIndex={-1} className="outline-none">
        <p className="font-semibold text-foreground">So ist es sinnvoll:</p>
        <ol className="mt-3 space-y-3">
          {play.items.map((item, i) => {
            const correct = order[i] === i;
            return (
              <li key={item.label} className="flex gap-3">
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    correct
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
                  }`}
                >
                  {correct ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                  <span className="sr-only">{correct ? 'Richtig platziert:' : 'Falsch platziert:'}</span>
                </span>
                <div>
                  <p className="font-semibold text-foreground">
                    {i + 1}. {item.label}
                  </p>
                  <p className="text-sm text-muted-foreground">{item.reason}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 border-t border-border pt-5">
          <GameResult headline={`${right} von ${order.length} am richtigen Platz`} onRestart={onRestart}>
            {right === order.length
              ? 'Perfekt. Du darfst die Bauleitung übernehmen.'
              : 'Schon eine vertauschte Etappe kann in echt Zuschüsse oder Effizienz kosten.'}
          </GameResult>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xl font-semibold leading-snug text-foreground">{play.question}</p>
      <ol className="mt-5 space-y-2">
        {order.map((item, i) => {
          const { label } = play.items[item];
          return (
            <li key={item} className="flex items-center gap-2 rounded-xl border border-border bg-background py-1.5 pl-4 pr-1.5">
              <span className="w-5 shrink-0 font-bold tabular-nums text-primary">{i + 1}</span>
              <span className="min-w-0 flex-1 text-sm font-medium text-foreground sm:text-base">{label}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0"
                disabled={i === 0}
                aria-label={`${label} nach oben`}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0"
                disabled={i === order.length - 1}
                aria-label={`${label} nach unten`}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown className="h-5 w-5" aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">
        {moved}
      </p>
      <Button className="mt-5 min-h-11" onClick={() => setChecked(true)}>
        Reihenfolge prüfen
      </Button>
    </div>
  );
};

export default OrderPlay;
