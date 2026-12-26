import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Gamepad2, ListOrdered, Scale, SlidersHorizontal } from 'lucide-react';
import type { PlayData, PlayType } from '../../../supabase/functions/_shared/playModules';
import StoryPlay from './StoryPlay';
import MythPlay from './MythPlay';
import EstimatePlay from './EstimatePlay';
import OrderPlay from './OrderPlay';

export const PLAY_KIND: Record<PlayType, { label: string; icon: typeof Gamepad2 }> = {
  story: { label: 'Interaktive Geschichte', icon: BookOpen },
  myth: { label: 'Mythos oder Wahrheit', icon: Scale },
  estimate: { label: 'Schätzduell', icon: SlidersHorizontal },
  order: { label: 'Richtige Reihenfolge', icon: ListOrdered },
};

interface Props {
  id: string;
  title: string;
  summary: string;
  play: PlayData;
  ctaRoute?: string | null;
  ctaLabel?: string | null;
  className?: string;
}

function renderPlay(play: PlayData, restart: () => void): ReactNode {
  switch (play.type) {
    case 'story':
      return <StoryPlay play={play} onRestart={restart} />;
    case 'myth':
      return <MythPlay play={play} onRestart={restart} />;
    case 'estimate':
      return <EstimatePlay play={play} onRestart={restart} />;
    case 'order':
      return <OrderPlay play={play} onRestart={restart} />;
  }
}

/** Frame around every story and mini game; used in articles and on /spiele. */
const PlayModule = ({ id, title, summary, play, ctaRoute, ctaLabel, className = '' }: Props) => {
  // A new key resets the whole game state on restart.
  const [round, setRound] = useState(0);
  const { label, icon: Icon } = PLAY_KIND[play.type];
  const cta = ctaRoute && ctaRoute.startsWith('/') && !ctaRoute.startsWith('//');

  return (
    <section
      aria-labelledby={`play-${id}`}
      data-testid={`play-${id}`}
      className={`not-prose google-auto-ads-ignore mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}
    >
      <header className="border-b border-border bg-secondary/60 px-5 py-4 sm:px-6">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </span>
        <h3 id={`play-${id}`} className="mt-1 text-xl font-bold leading-snug text-foreground">
          {title}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{summary}</p>
      </header>
      <div className="px-5 py-5 sm:px-6 sm:py-6" key={round}>
        {renderPlay(play, () => setRound((r) => r + 1))}
      </div>
      {cta && (
        <div className="border-t border-border px-5 py-3 sm:px-6">
          <Link
            to={ctaRoute}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {ctaLabel || 'Mehr dazu'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
};

export default PlayModule;
