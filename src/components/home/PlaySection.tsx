import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PlayModule from '@/components/play/PlayModule';
import { playHub, playModules } from '@/data/playModules';

/** Playable story directly on the homepage plus the way to all games. */
const PlaySection = () => {
  const story = playModules[0];
  return (
    <section className="py-16">
      <div className="mx-auto max-w-4xl px-4">
        <h2 className="text-3xl font-bold text-foreground">Lust auf eine kleine Baustelle?</h2>
        <p className="mb-8 mt-2 max-w-2xl text-muted-foreground">
          Probier aus, was deine Entscheidungen beim Sanieren bewirken. Kostet nichts, staubt nicht.
        </p>
        <PlayModule
          id={story.id}
          title={story.title}
          summary={story.summary}
          play={story.play}
          ctaRoute={story.cta_route}
          ctaLabel={story.cta_label}
        />
        <Link
          to={playHub.path}
          className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          Alle Spiele und Geschichten
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
};

export default PlaySection;
