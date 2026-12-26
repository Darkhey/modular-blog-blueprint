import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '@/config/site.config';

const TopicsPage = () => (
  <div className="theme-haus bg-background text-foreground">
    <Helmet>
      <title>Themenübersicht – Sanieren &amp; Sparen</title>
      <meta
        name="description"
        content="Alle Themen rund ums Sanieren: Heizung, Dämmung, Fördermittel, Fenster, Solarenergie und Smart Home."
      />
      <link rel="canonical" href="https://sanierenundsparen.de/themen" />
    </Helmet>
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-20">
      <h1 className="font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl">Themenübersicht</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        Unsere wichtigsten Inhalte rund um energieeffizientes Sanieren und Modernisieren.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {siteConfig.contentTopics.map((topic) => (
          <li key={topic.id}>
            <Link to={topic.seoUrl} className="group block h-full rounded-3xl bg-secondary p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-primary">
                {topic.name}
                <ArrowRight className="h-5 w-5 text-terra transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </h2>
              <p className="mt-2 text-muted-foreground">{topic.description}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-lg">
        Einen Begriff nicht verstanden?{' '}
        <Link to="/glossar" className="font-semibold text-primary underline underline-offset-4 hover:text-terra">
          Zum Glossar
        </Link>
      </p>
    </div>
  </div>
);

export default TopicsPage;
