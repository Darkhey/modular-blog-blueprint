import { useState } from 'react';
import { ArrowRight, CheckCircle, Search } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const field =
  'min-h-[52px] w-full rounded-full border border-primary-foreground/40 bg-transparent px-6 text-base text-primary-foreground placeholder:text-primary-foreground/60 focus:border-sun focus:outline-none focus:ring-2 focus:ring-sun';
const button =
  'inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-full bg-sun px-7 font-semibold text-[#1d2a22] transition-transform duration-200 hover:scale-[1.03] active:scale-100 disabled:opacity-60';

const AdvisorSearch = () => {
  const [location, setLocation] = useState('');

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const query = `Energieberater Sanierungsfahrplan in ${location.trim()} BAFA KfW Vor-Ort-Beratung`;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Energieberater in Ihrer Nähe</h2>
      <p className="mt-3 text-primary-foreground/80">
        Ein Sanierungsfahrplan vom Fachmann erhöht bei Dämmung und Fenstern oft auch den Zuschuss.
      </p>
      <form onSubmit={search} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="advisor-location" className="sr-only">PLZ oder Ort</label>
        <input
          id="advisor-location"
          required
          pattern=".*\S.*"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="PLZ oder Ort"
          autoComplete="postal-code"
          className={field}
        />
        <button type="submit" className={button}>
          <Search className="h-4 w-4" aria-hidden="true" /> Suchen
        </button>
      </form>
      <p className="mt-3 text-sm text-primary-foreground/70">Öffnet eine Google-Suche in einem neuen Tab.</p>
    </div>
  );
};

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    const { error } = await supabase.from('newsletter_subscriptions').insert({ email });
    if (!error) {
      setState('done');
      return;
    }
    setState('idle');
    if (error.code === '23505') toast.info('Diese E-Mail ist bereits angemeldet.');
    else toast.error('Fehler bei der Anmeldung. Bitte versuchen Sie es erneut.');
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Neues zur Förderung per E-Mail</h2>
      <p className="mt-3 text-primary-foreground/80">
        Neue Ratgeber, geänderte Förderprogramme und Spartipps in unserem Newsletter.
      </p>
      {state === 'done' ? (
        <p role="status" className="mt-6 flex min-h-[52px] items-center gap-3 font-semibold text-sun">
          <CheckCircle className="h-6 w-6" aria-hidden="true" /> Vielen Dank, Sie sind angemeldet.
        </p>
      ) : (
        <form onSubmit={subscribe} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">E-Mail-Adresse</label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ihre E-Mail-Adresse"
            autoComplete="email"
            className={field}
          />
          <button type="submit" disabled={state === 'sending'} className={button}>
            {state === 'sending' ? 'Wird gesendet…' : 'Anmelden'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
};

const ContactSection = () => (
  <section aria-label="Beratung und Newsletter" className="bg-primary text-primary-foreground">
    <div className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
      <AdvisorSearch />
      <Newsletter />
    </div>
  </section>
);

export default ContactSection;
