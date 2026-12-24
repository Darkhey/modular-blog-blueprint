import { Helmet } from 'react-helmet-async';
import { Clock } from 'lucide-react';
import PlayModule, { PLAY_KIND } from '@/components/play/PlayModule';
import { playHub, playModules } from '@/data/playModules';

export default function SpielePage() {
  const url = `https://sanierenundsparen.de${playHub.path}`;
  return (
    <div className="bg-background">
      <Helmet>
        <title>{playHub.title}</title>
        <meta name="description" content={playHub.description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={playHub.title} />
        <meta property="og:description" content={playHub.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
      </Helmet>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">{playHub.heading}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{playHub.intro}</p>
          <nav aria-label="Spiele auf dieser Seite" className="mt-8 grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {playModules.map((m) => {
              const { icon: Icon } = PLAY_KIND[m.play.type];
              return (
                <a
                  key={m.id}
                  href={`#${m.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-md py-1.5 font-medium text-foreground hover:text-primary"
                >
                  <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="flex-1">{m.title}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-normal text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {m.duration}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>
      </section>
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12">
        {playModules.map((m) => (
          <div key={m.id} id={m.id} className="scroll-mt-28">
            <PlayModule
              id={m.id}
              title={m.title}
              summary={m.summary}
              play={m.play}
              ctaRoute={m.cta_route}
              ctaLabel={m.cta_label}
            />
          </div>
        ))}
        <p className="text-sm text-muted-foreground">{playHub.note}</p>
      </div>
    </div>
  );
}
