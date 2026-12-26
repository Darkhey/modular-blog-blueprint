
import { BlogPost } from '@/hooks/useBlogPosts';
import BlogPostContentSEO from './BlogPostContentSEO';
import HeizungModernisierungContentSEO from './HeizungModernisierungContentSEO';
import FensterTuerenContentSEO from './FensterTuerenContentSEO';
import SolarenergieContentSEO from './SolarenergieContentSEO';
import InArticleAd from '@/components/ads/InArticleAd';
import InteractiveElement from '@/components/blog/interactive/InteractiveElement';
import PlayModule from '@/components/play/PlayModule';
import { ArticleElement, finishedElements, isPlayElement, splitByPlaceholders } from '@/lib/interactiveElements';
import { splitArticle } from '@/lib/articleSplit';
import { suggestPlayModule } from '@/data/playModules';

/** Article HTML with interactive elements rendered at their placeholders. */
const ArticleHtml = ({ html, elements }: { html: string; elements: ArticleElement[] }) => (
  <>
    {splitByPlaceholders(html, elements).map((segment, index) =>
      segment.type === 'interactive' ? (
        isPlayElement(segment.element) ? (
          <PlayModule
            key={segment.element.id}
            id={segment.element.id}
            title={segment.element.title}
            summary={segment.element.summary}
            play={segment.element.play}
            ctaRoute={segment.element.cta_route}
            ctaLabel={segment.element.cta_label}
            className="my-10"
          />
        ) : (
          <InteractiveElement key={segment.element.id} element={segment.element} />
        )
      ) : (
        <div
          key={index}
          className="prose prose-lg max-w-4xl mx-auto"
          dangerouslySetInnerHTML={{ __html: segment.html }}
        />
      ),
    )}
  </>
);

interface ArticleBodyProps {
  post: BlogPost;
}

const ArticleBody = ({ post }: ArticleBodyProps) => {
  const elements = finishedElements(post.interactive_elements);
  const [firstHalf, secondHalf] = splitArticle(post.content);
  // Articles without their own story or game get a matching one from the collection.
  const suggestion = elements.some(isPlayElement) ? null : suggestPlayModule(post);

  return (
    <div className="space-y-8">
      {/* Erste Hälfte des Artikels */}
      <ArticleHtml html={firstHalf} elements={elements} />
      
      {/* In-Article Ad */}
      <InArticleAd />
      
      {/* Zweite Hälfte des Artikels */}
      <ArticleHtml html={secondHalf} elements={elements} />

      {suggestion && (
        <PlayModule
          id={suggestion.id}
          title={suggestion.title}
          summary={suggestion.summary}
          play={suggestion.play}
          ctaRoute={suggestion.cta_route}
          ctaLabel={suggestion.cta_label}
        />
      )}

      {/* Zusätzliche SEO-Inhalte je nach Artikel-Typ */}
      {post.slug.includes('daemmstoffe-vergleich') && (
        <BlogPostContentSEO post={post} />
      )}
      
      {post.slug.includes('heizung-modernisieren') && (
        <HeizungModernisierungContentSEO post={post} />
      )}
      
      {post.slug.includes('fenster') && (
        <FensterTuerenContentSEO post={post} />
      )}
      
      {post.slug.includes('solar') && (
        <SolarenergieContentSEO post={post} />
      )}
    </div>
  );
};

export default ArticleBody;
