import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { siteConfig } from '@/config/site.config';
import { ahansdampfBlogPost } from '@/data/ahansdampfBlogPost';
import { BlogPost, useBlogPosts } from '@/hooks/useBlogPosts';
import { usePopularSearchTopics } from '@/hooks/usePopularSearchTopics';
import { useRankedPosts } from '@/hooks/useRankedPosts';
import { cn } from '@/lib/utils';
import daemmungImg from '@/assets/blog-hero-daemmung.jpg';
import fensterImg from '@/assets/blog-hero-fenster.jpg';
import foerdermittelImg from '@/assets/blog-hero-foerdermittel.jpg';
import heizungImg from '@/assets/blog-hero-heizung.jpg';
import solarImg from '@/assets/blog-hero-solar.jpg';
import sanierungsfahrplanImg from '@/assets/sanierungsfahrplan-hero.jpg';

const TOPIC_IMAGES: [string, string][] = [
  ['Fenster', fensterImg],
  ['Wärmepumpe', heizungImg],
  ['Heizung', heizungImg],
  ['Dämmung', daemmungImg],
  ['Solar', solarImg],
  ['Photovoltaik', solarImg],
  ['Förder', foerdermittelImg],
];
const topicImage = (post: BlogPost) =>
  TOPIC_IMAGES.find(([keyword]) => `${post.title} ${post.topic}`.includes(keyword))?.[1] ?? sanierungsfahrplanImg;

const TABS = [
  { id: 'new', label: 'Neu' },
  { id: 'popular', label: 'Beliebt' },
] as const;

const GuidesSection = () => {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('new');
  // Je einer mehr als gezeigt, falls der Leitartikel in der Liste auftaucht
  const latest = useBlogPosts(undefined, 5);
  const ranked = useRankedPosts(5);
  const { data: searches } = usePopularSearchTopics();

  const lead = ahansdampfBlogPost;
  const { data, isLoading } = tab === 'new' ? latest : ranked;
  const posts = (data ?? []).filter((p) => p.slug !== lead.slug).slice(0, 4);

  return (
    <section aria-labelledby="ratgeber-title" className="bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="ratgeber-title" className="font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl">
            Ratgeber
          </h2>
          <div role="group" aria-label="Artikel sortieren" className="flex rounded-full border border-border bg-background p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'min-h-[40px] rounded-full px-5 font-semibold transition-colors',
                  tab === t.id ? 'bg-primary text-primary-foreground' : 'text-primary hover:bg-secondary',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <article className="reveal">
            <Link to={`/blog/${lead.slug}`} className="group block">
              <div className="overflow-hidden rounded-3xl">
                <img
                  src={lead.heroImageUrl}
                  alt={lead.imageAlt}
                  width={1200}
                  height={800}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold leading-snug text-primary decoration-terra decoration-2 underline-offset-4 group-hover:underline sm:text-3xl">
                {lead.title}
              </h3>
              <p className="mt-3 text-muted-foreground">{lead.excerpt}</p>
            </Link>
          </article>

          <ul className="divide-y divide-border border-y border-border" aria-busy={isLoading}>
            {isLoading
              ? Array.from({ length: 4 }, (_, i) => (
                  <li key={i} className="flex gap-5 py-5">
                    <Skeleton className="h-24 w-28 shrink-0 rounded-2xl" />
                    <span className="flex-1 space-y-3 pt-2">
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-5 w-2/3" />
                    </span>
                  </li>
                ))
              : posts.map((post) => (
                  <li key={`${tab}-${post.id}`} className="animate-fade-in">
                    <Link to={`/blog/${post.slug}`} className="group flex items-center gap-5 py-5">
                      <span className="h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-muted sm:w-36">
                        <img
                          src={post.hero_image_url || post.cover_url || topicImage(post)}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = topicImage(post);
                          }}
                          alt=""
                          width={144}
                          height={96}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="text-sm font-medium text-terra">{post.topic}</span>
                        <h3 className="line-clamp-3 font-display text-lg font-bold leading-snug text-primary decoration-terra decoration-2 underline-offset-4 group-hover:underline sm:text-xl">
                          {post.title}
                        </h3>
                      </span>
                    </Link>
                  </li>
                ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-2">
          {siteConfig.contentTopics.map((topic) => (
            <Link
              key={topic.id}
              to={topic.seoUrl}
              className="inline-flex min-h-[44px] items-center rounded-full border border-primary/30 px-5 font-medium text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              {topic.name}
            </Link>
          ))}
          <Link
            to="/blog"
            className="group ml-auto inline-flex min-h-[44px] items-center gap-2 font-semibold text-primary underline decoration-terra decoration-2 underline-offset-8"
          >
            Alle Artikel
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        {searches && searches.length > 0 && (
          <p className="mt-8 max-w-4xl leading-loose text-muted-foreground">
            <strong className="font-semibold text-primary">Oft gesucht: </strong>
            {searches.map((s, i) => (
              <span key={s.query}>
                {i > 0 && ' · '}
                <Link to={`/blog/${s.slug}`} className="underline underline-offset-4 hover:text-terra">
                  {s.query}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
};

export default GuidesSection;
