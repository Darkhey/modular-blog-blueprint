import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MousePointerClick } from 'lucide-react';
import {
  buildWidgetDocument,
  InteractiveElementData,
  WIDGET_ERROR_MESSAGE,
  WIDGET_HEIGHT_MESSAGE,
} from '@/lib/interactiveElements';

interface Props {
  element: InteractiveElementData;
}

/**
 * Renders one AI-programmed article element. Its code is isolated in a
 * sandboxed iframe: scripts may run, but without access to this page,
 * cookies, storage or the network.
 */
const InteractiveElement = ({ element }: Props) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(360);
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      const data = event.data as { type?: string; height?: unknown } | null;
      if (data?.type === WIDGET_ERROR_MESSAGE) setFailed(true);
      if (data?.type === WIDGET_HEIGHT_MESSAGE && typeof data.height === 'number' && Number.isFinite(data.height)) {
        setHeight(Math.min(2400, Math.max(80, Math.round(data.height) + 4)));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const srcDoc = useMemo(() => buildWidgetDocument(element, dark), [element, dark]);
  const cta = element.cta_route && element.cta_route.startsWith('/') && !element.cta_route.startsWith('//');

  return (
    <figure
      className="not-prose google-auto-ads-ignore mx-auto my-10 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
      data-testid={`interactive-${element.id}`}
    >
      <figcaption className="border-b border-border bg-secondary/60 px-5 py-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
          <MousePointerClick className="h-4 w-4" aria-hidden="true" />
          Interaktiv
        </span>
        <p className="mt-1 text-lg font-bold leading-snug text-foreground">{element.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{element.summary}</p>
      </figcaption>

      {!failed && (
        <div className="px-4 py-5 sm:px-5">
          <iframe
            ref={frameRef}
            title={element.title}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            loading="lazy"
            srcDoc={srcDoc}
            style={{ height }}
            className="block w-full border-0"
          />
        </div>
      )}

      {cta && (
        <div className="border-t border-border px-5 py-3">
          <Link
            to={element.cta_route!}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {element.cta_label || 'Zum ausführlichen Rechner'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </figure>
  );
};

export default InteractiveElement;
