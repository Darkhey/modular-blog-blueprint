import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, FileText, Gamepad2 } from 'lucide-react';
import { BlogPost } from '@/hooks/useBlogPosts';
import { getReadingStats, formatWordCount } from '@/lib/readingStats';
import { finishedElements, isPlayElement } from '@/lib/interactiveElements';

import heizungImg from '@/assets/blog-hero-heizung.jpg';
import daemmungImg from '@/assets/blog-hero-daemmung.jpg';
import solarImg from '@/assets/blog-hero-solar.jpg';
import foerdermittelImg from '@/assets/blog-hero-foerdermittel.jpg';
import einblasdaemmungImg from '@/assets/blog-hero-einblasdaemmung.jpg';
import sanierungsfahrplanImg from '@/assets/sanierungsfahrplan-hero.jpg';
import fensterImg from '@/assets/blog-hero-fenster.jpg';
import smarthomeImg from '@/assets/blog-hero-smarthome.jpg';
import waermepumpeImg from '@/assets/blog-hero-waermepumpe.jpg';
import waermepumpeAltbauImg from '@/assets/blog-hero-waermepumpe-altbau.jpg';
import renovierungstrendsImg from '@/assets/blog-hero-renovierungstrends-2026.jpg';
import badezimmerImg from '@/assets/blog-hero-badezimmer.jpg';
import kernsanierungImg from '@/assets/blog-hero-kernsanierung.jpg';

// Topic keywords → local images (priority order)
const topicImageMap: [string, string][] = [
  ['Kernsanierung', kernsanierungImg],
  ['Teilsanierung', kernsanierungImg],
  ['Badezimmer', badezimmerImg],
  ['Feuchtraum', badezimmerImg],
  ['Altbau', waermepumpeAltbauImg],
  ['Fenster', fensterImg],
  ['Tür', fensterImg],
  ['Smart Home', smarthomeImg],
  ['Smart', smarthomeImg],
  ['Thermostat', smarthomeImg],
  ['Wärmepumpe', waermepumpeImg],
  ['Heizung', heizungImg],
  ['Dämmung', daemmungImg],
  ['Einblasdämmung', einblasdaemmungImg],
  ['Isolierung', daemmungImg],
  ['Solar', solarImg],
  ['Photovoltaik', solarImg],
  ['Balkonkraftwerk', solarImg],
  ['Förder', foerdermittelImg],
  ['KfW', foerdermittelImg],
  ['BAFA', foerdermittelImg],
  ['Zuschuss', foerdermittelImg],
  ['Sanierung', sanierungsfahrplanImg],
  ['Renovierung', renovierungstrendsImg],
  ['Grauwasser', daemmungImg],
];

const findTopicImage = (post: BlogPost): string | null => {
  const searchText = `${post.title} ${post.topic}`;
  for (const [keyword, img] of topicImageMap) {
    if (searchText.includes(keyword)) return img;
  }
  return null;
};

const getImage = (post: BlogPost) => {
  // Always prefer our curated local images based on topic/title keywords
  const topicImg = findTopicImage(post);
  if (topicImg) return topicImg;
  // Only fall back to DB URLs if no local match
  return post.hero_image_url || post.cover_url || sanierungsfahrplanImg;
};

interface BlogCardProps {
  post: BlogPost;
}

const BlogCard = ({ post }: BlogCardProps) => {
  const isNew = post.published_at && (Date.now() - new Date(post.published_at).getTime()) < 7 * 24 * 60 * 60 * 1000;
  const hasGame = finishedElements(post.interactive_elements).some(isPlayElement);
  const { words, minutes } = getReadingStats(post.content, post.read_time);

  return (
    <article className="group glass rounded-2xl border border-border/60 overflow-hidden hover:shadow-glow transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
      {/* Image */}
      <Link to={`/blog/${post.slug}`} className="block relative h-48 overflow-hidden">
        <img
          src={getImage(post)}
          alt={post.image_alt || post.title}
          width={640}
          height={360}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          decoding="async"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <span className="text-white text-sm font-medium flex items-center gap-1">
            Weiterlesen <ArrowRight className="w-4 h-4" />
          </span>
        </div>
        {/* Topic Badge */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className="px-2.5 py-1 rounded-full text-xs font-semibold text-white shadow-sm"
            style={{ backgroundColor: post.topic_color }}
          >
            {post.topic}
          </span>
          {isNew && (
            <span className="px-2 py-1 rounded-full text-xs font-bold bg-amber-400 text-amber-900">NEU</span>
          )}
          {hasGame && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-semibold text-gray-900">
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              Mit Spiel
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <h2 className="text-lg font-bold text-card-foreground mb-2 line-clamp-2">
          <Link to={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
            {post.title}
          </Link>
        </h2>

        <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-1">
          {post.excerpt}
        </p>


        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {new Date(post.published_at).toLocaleDateString('de-DE')}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={13} />
              {minutes} Min.
            </span>
            {words > 0 && (
              <span className="hidden sm:flex items-center gap-1" title="Wortanzahl">
                <FileText size={13} />
                {formatWordCount(words)} Wörter
              </span>
            )}
          </div>
          <Link
            to={`/blog/${post.slug}`}
            className="text-primary font-semibold hover:underline"
          >
            Lesen →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
