ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS interactive_elements jsonb;

COMMENT ON COLUMN public.blog_posts.interactive_elements IS
  'AI-programmed interactive article widgets: [{id,title,summary,html}] rendered in a sandboxed iframe at the matching <div data-interactive="id"> placeholder in content.';