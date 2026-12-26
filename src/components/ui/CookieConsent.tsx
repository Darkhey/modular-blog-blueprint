
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

declare global {
  interface Window {
    adSenseInitialized?: boolean;
  }
}

const CookieConsent = () => {
  const [showConsent, setShowConsent] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analyticsConsent, setAnalyticsConsent] = useState(false);
  const [advertisingConsent, setAdvertisingConsent] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('cookie-consent');
      if (consent) {
        const consentData = JSON.parse(consent);
        setAnalyticsConsent(consentData.analytics);
        setAdvertisingConsent(consentData.advertising);
        updateGoogleConsent(consentData.analytics, consentData.advertising);
      } else {
        setShowConsent(true);
        initializeGoogleConsent(false, false);
      }
    } catch (error) {
      console.error("Cookie-Consent Fehler:", error);
      setShowConsent(true);
      initializeGoogleConsent(false, false);
    }
  }, []);

  // Link in der Fußzeile: Auswahl später ändern
  useEffect(() => {
    const reopen = () => {
      setShowDetails(true);
      setShowConsent(true);
    };
    window.addEventListener('open-cookie-settings', reopen);
    return () => window.removeEventListener('open-cookie-settings', reopen);
  }, []);

  const initializeGoogleConsent = (analytics: boolean, advertising: boolean) => {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'default', {
        analytics_storage: analytics ? 'granted' : 'denied',
        ad_storage: advertising ? 'granted' : 'denied',
        ad_user_data: advertising ? 'granted' : 'denied',
        ad_personalization: advertising ? 'granted' : 'denied',
        functionality_storage: 'granted',
        security_storage: 'granted',
        wait_for_update: 500
      });
    }
  };

  const updateGoogleConsent = (analytics: boolean, advertising: boolean) => {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: analytics ? 'granted' : 'denied',
        ad_storage: advertising ? 'granted' : 'denied',
        ad_user_data: advertising ? 'granted' : 'denied',
        ad_personalization: advertising ? 'granted' : 'denied',
      });
    }
  };

  const handleSaveConsent = (analytics: boolean, advertising: boolean) => {
    try {
      const consentData = {
        necessary: true,
        analytics,
        advertising,
        timestamp: Date.now(),
        version: '1.1',
        gdpr_applies: true
      };
      
      localStorage.setItem('cookie-consent', JSON.stringify(consentData));
      updateGoogleConsent(analytics, advertising);
      setShowConsent(false);

      // Informiert die App im selben Tab über die neue Einwilligung
      // (das storage-Event feuert nur in anderen Tabs)
      window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: consentData }));

      // Tracking-Events für Consent
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'consent_update', {
          event_category: 'privacy',
          analytics_consent: analytics,
          advertising_consent: advertising,
          consent_method: 'manual_selection'
        });
      }
    } catch (error) {
      console.error("Konnte Cookie-Einstellungen nicht speichern:", error);
    }
  };

  const acceptAll = () => {
    setAnalyticsConsent(true);
    setAdvertisingConsent(true);
    handleSaveConsent(true, true);
  };

  const saveSelection = () => {
    handleSaveConsent(analyticsConsent, advertisingConsent);
  };
  
  const acceptNecessary = () => {
    setAnalyticsConsent(false);
    setAdvertisingConsent(false);
    handleSaveConsent(false, false);
  };

  if (!showConsent) return null;

  const choice = 'min-h-[44px] flex-1 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90';

  return (
    <section
      aria-label="Cookie-Einstellungen"
      className="theme-haus fixed inset-x-3 bottom-3 z-50 max-h-[calc(100svh-1.5rem)] overflow-y-auto rounded-3xl border border-border bg-card p-5 text-foreground shadow-2xl animate-fade-in sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[26rem] sm:p-6"
    >
      <p className="font-display text-lg font-bold text-primary">Cookies auf dieser Seite</p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Wir möchten Cookies für Statistik und personalisierte Werbung nutzen. Ihre Auswahl können Sie
        jederzeit unten auf der Seite ändern.{' '}
        <Link to="/datenschutz" className="underline hover:text-terra">Datenschutz</Link>
        {' · '}
        <Link to="/impressum" className="underline hover:text-terra">Impressum</Link>
      </p>

      {showDetails && (
        <div className="mt-4 divide-y divide-border border-y border-border">
          <div className="flex items-center justify-between gap-4 py-3 text-sm">
            <span>
              <span className="block font-medium">Notwendig</span>
              <span className="text-muted-foreground">Grundfunktionen der Website</span>
            </span>
            <span className="font-medium text-primary">Immer aktiv</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-3 text-sm">
            <Label htmlFor="analytics-switch" className="cursor-pointer">
              <span className="block font-medium">Statistik</span>
              <span className="font-normal text-muted-foreground">Google Analytics</span>
            </Label>
            <Switch id="analytics-switch" checked={analyticsConsent} onCheckedChange={setAnalyticsConsent} />
          </div>
          <div className="flex items-center justify-between gap-4 py-3 text-sm">
            <Label htmlFor="advertising-switch" className="cursor-pointer">
              <span className="block font-medium">Werbung</span>
              <span className="font-normal text-muted-foreground">Personalisierte Anzeigen über Google AdSense</span>
            </Label>
            <Switch id="advertising-switch" checked={advertisingConsent} onCheckedChange={setAdvertisingConsent} />
          </div>
        </div>
      )}

      {/* Ablehnen und Zustimmen bewusst gleichwertig gestaltet */}
      <div className="mt-4 flex gap-2 text-sm">
        <button type="button" onClick={acceptNecessary} className={choice}>Nur notwendige</button>
        <button type="button" onClick={acceptAll} className={choice}>Alle akzeptieren</button>
      </div>
      <button
        type="button"
        onClick={showDetails ? saveSelection : () => setShowDetails(true)}
        className="mt-2 min-h-[40px] w-full text-sm font-medium text-primary underline underline-offset-4 hover:text-terra"
      >
        {showDetails ? 'Auswahl speichern' : 'Einzeln auswählen'}
      </button>
    </section>
  );
};

export default CookieConsent;
