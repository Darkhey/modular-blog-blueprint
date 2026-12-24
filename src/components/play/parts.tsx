import { ReactNode, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Moves keyboard and screen-reader focus to a new step, but not on first render. */
export function useStepFocus<T extends HTMLElement>(step: unknown) {
  const ref = useRef<T>(null);
  const first = useRef(step);
  useEffect(() => {
    if (first.current === step) return;
    first.current = step;
    ref.current?.focus({ preventScroll: true });
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: top - 120, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [step]);
  return ref;
}

export const Progress = ({ current, total, points }: { current: number; total: number; points: string }) => (
  <div className="mb-5">
    <div className="mb-2 flex justify-between text-sm text-muted-foreground">
      <span>
        Runde {current} von {total}
      </span>
      <span>{points}</span>
    </div>
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < current ? 'bg-primary' : 'bg-muted'}`} />
      ))}
    </div>
  </div>
);

export const GameResult = ({
  headline,
  children,
  onRestart,
}: {
  headline: string;
  children: ReactNode;
  onRestart: () => void;
}) => (
  <div>
    <p className="text-2xl font-bold text-foreground">{headline}</p>
    <div className="mt-2 text-muted-foreground">{children}</div>
    <Button variant="outline" className="mt-5 min-h-11" onClick={onRestart}>
      <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
      Noch einmal spielen
    </Button>
  </div>
);
