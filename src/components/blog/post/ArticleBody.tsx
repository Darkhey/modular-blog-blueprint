
import { BlogPost } from '@/hooks/useBlogPosts';
import BlogPostContentSEO from './BlogPostContentSEO';
import HeizungModernisierungContentSEO from './HeizungModernisierungContentSEO';
import FensterTuerenContentSEO from './FensterTuerenContentSEO';
import SolarenergieContentSEO from './SolarenergieContentSEO';
import InArticleAd from '@/components/ads/InArticleAd';
import InteractiveElement from '@/components/blog/interactive/InteractiveElement';
import { finishedElements, splitByPlaceholders, InteractiveElementData } from '@/lib/interactiveElements';

/** Article HTML with interactive elements rendered at their placeholders. */
const ArticleHtml = ({ html, elements }: { html: string; elements: InteractiveElementData[] }) => (
  <>
    {splitByPlaceholders(html, elements).map((segment, index) =>
      segment.type === 'interactive' ? (
        <InteractiveElement key={segment.element.id} element={segment.element} />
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
  // Split content for ad placement
  const contentParts = post.content.split('</p>');
  const midPoint = Math.floor(contentParts.length / 2);
  const firstHalf = contentParts.slice(0, midPoint).join('</p>') + '</p>';
  const secondHalf = contentParts.slice(midPoint).join('</p>');

  return (
    <div className="space-y-8">
      {/* Erste Hälfte des Artikels */}
      <ArticleHtml html={firstHalf} elements={elements} />
      
      {/* In-Article Ad */}
      <InArticleAd />
      
      {/* Zweite Hälfte des Artikels */}
      <ArticleHtml html={secondHalf} elements={elements} />
      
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
