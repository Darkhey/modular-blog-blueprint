import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface TopicLink {
  query: string;
  impressions: number;
  slug: string;
  title: string;
}

const tokens = (value: string) =>
  value
    .toLowerCase()
    .split(/[^a-zäöüß0-9]+/)
    .filter((t) => t.length > 3);

/**
 * Shows what people actually search for (Search Console) and links each
 * query to the article that fits it best.
 */
export const usePopularSearchTopics = (limit = 8) =>
  useQuery({
    queryKey: ['popular-search-topics', limit],
    staleTime: 30 * 60 * 1000,
    queryFn: async (): Promise<TopicLink[]> => {
      const [{ data: stats }, { data: posts }] = await Promise.all([
        supabase
          .from('search_console_stats')
          .select('query, impressions, clicks')
          .eq('dimension', 'query')
          .order('impressions', { ascending: false })
          .limit(120),
        supabase
          .from('blog_posts')
          .select('slug, title, focus_keyword, topic')
          .eq('status', 'published')
          .limit(300),
      ]);

      if (!stats?.length || !posts?.length) return [];

      const result: TopicLink[] = [];
      const usedQueries = new Set<string>();

      for (const row of stats) {
        const query = String((row as any).query || '').trim();
        if (!query || usedQueries.has(query.toLowerCase())) continue;

        const qTokens = tokens(query);
        if (qTokens.length === 0) continue;

        let best: { slug: string; title: string; score: number } | null = null;
        for (const post of posts as any[]) {
          const haystack = `${post.title} ${post.focus_keyword || ''} ${post.topic || ''}`.toLowerCase();
          const score = qTokens.reduce(
            (acc, token) => acc + (haystack.includes(token) ? token.length : 0),
            0,
          );
          if (score > 0 && (!best || score > best.score)) {
            best = { slug: post.slug, title: post.title, score };
          }
        }

        if (best && best.score >= 8) {
          usedQueries.add(query.toLowerCase());
          result.push({
            query,
            impressions: Number((row as any).impressions || 0),
            slug: best.slug,
            title: best.title,
          });
        }
        if (result.length >= limit) break;
      }

      return result;
    },
  });
