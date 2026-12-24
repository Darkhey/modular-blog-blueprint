import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { MythPlay as MythData } from '../../../supabase/functions/_shared/playModules';
import { GameResult, Progress, useStepFocus } from './parts';

const MythPlay = ({ play, onRestart }: { play: MythData; onRestart: () => void }) => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const focusRef = useStepFocus<HTMLDivElement>(`${index}-${guess}`);
  const total = play.items.length;
  const item = play.items[index];

  const answer = (value: boolean) => {
    setGuess(value);
    if (value === item.answer) setScore((s) => s + 1);
  };

  if (!item) {
    const share = score / total;
    return (
      <div ref={focusRef} tabIndex={-1} className="outline-none">
        <GameResult headline={`${score} von ${total} richtig`} onRestart={onRestart}>
          {share === 1
            ? 'Makellos. Auf der nächsten Grillparty übernimmst du das Thema Haus.'
            : share >= 0.6
              ? 'Stark. Ein, zwei Mythen haben sich noch festgehalten, jetzt bist du sie los.'
              : 'Keine Sorge, diese Mythen halten sich seit Jahrzehnten. Ab heute nicht mehr bei dir.'}
        </GameResult>
      </div>
    );
  }

  const correct = guess === item.answer;
  return (
    <div>
      <Progress current={index + 1} total={total} points={`${score} richtig`} />
      <div ref={focusRef} tabIndex={-1} className="outline-none">
        <p className="text-xl font-semibold leading-snug text-foreground">„{item.statement}“</p>
        {guess === null ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="outline" className="min-h-12" onClick={() => answer(true)}>
              Stimmt
            </Button>
            <Button variant="outline" className="min-h-12" onClick={() => answer(false)}>
              Mythos
            </Button>
          </div>
        ) : (
          <div className="mt-5 animate-fade-in motion-reduce:animate-none">
            <p className={`font-bold ${correct ? 'text-primary' : 'text-amber-700 dark:text-amber-400'}`}>
              {correct ? 'Richtig!' : 'Leider nein.'} {item.answer ? 'Das stimmt.' : 'Das ist ein Mythos.'}
            </p>
            <p className="mt-2 leading-relaxed text-foreground">{item.explanation}</p>
            <Button
              className="mt-5 min-h-11"
              onClick={() => {
                setIndex(index + 1);
                setGuess(null);
              }}
            >
              {index + 1 < total ? 'Nächste Aussage' : 'Ergebnis ansehen'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MythPlay;
