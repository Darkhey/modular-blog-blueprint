import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** So lange darf eine nachgeladene Seite brauchen, bis ihr Sprungziel erscheint. */
const HASH_TIMEOUT = 5000;

/** Neue Seiten beginnen oben oder an der Sprungmarke und blenden kurz ein. */
const PageTransition = () => {
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    // Zurück/Vor behält die Position.
    if (navigation !== 'POP') window.scrollTo(0, 0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document
      .getElementById('main-content')
      ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  }, [pathname, navigation]);

  // React Router springt nicht selbst zu #ziel, und das Ziel ist oft noch nicht geladen.
  useEffect(() => {
    if (!hash || navigation === 'POP') return;
    const id = decodeURIComponent(hash.slice(1));
    const jump = () => {
      const target = document.getElementById(id);
      target?.scrollIntoView();
      return Boolean(target);
    };
    if (jump()) return;
    const observer = new MutationObserver(() => {
      if (jump()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), HASH_TIMEOUT);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [key, hash, navigation]);

  return null;
};

export default PageTransition;
