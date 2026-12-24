import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Neue Seiten beginnen oben und blenden kurz ein. */
const PageTransition = () => {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    // Zurück/Vor behält die Position, Sprungmarken steuern sie selbst.
    if (navigation !== 'POP' && !hash) window.scrollTo(0, 0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document
      .getElementById('main-content')
      ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  }, [pathname, hash, navigation]);

  return null;
};

export default PageTransition;
