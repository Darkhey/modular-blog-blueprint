
import HouseLogo from './HouseLogo';
import { Link } from 'react-router-dom';
import { Mail, Instagram, Facebook } from 'lucide-react';
import { siteConfig } from '@/config/site.config';
import { calculatorsCatalog } from '@/data/calculatorsCatalog';

const Footer = () => {
  return (
    <footer className="bg-[#0c241b] text-white">
      {/* Footer Banner Ad */}
      {/* Auto Ads are handled via AdSense dashboard - no manual banner code needed */}

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <HouseLogo className="h-10 w-10 shrink-0" wall="fill-white" />
              <div>
                <h3 className="font-display text-xl font-bold">{siteConfig.projectName}</h3>
                <p className="text-stone-300 text-sm">{siteConfig.tagline}</p>
              </div>
            </div>
            <p className="text-stone-300 max-w-md">
              Ihr vertrauensvoller Ratgeber für energieeffiziente Sanierung, Modernisierung 
              und nachhaltige Kosteneinsparung im Eigenheim.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2">
              {siteConfig.navigation.map((item) => (
                <li key={item.name}>
                  <Link 
                    to={item.href} 
                    className="text-stone-300 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link 
                  to="/smart-home-produkte" 
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Smart Home Produkte
                </Link>
              </li>
              <li>
                <Link 
                  to="/sanierungscheck" 
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Sanierungscheck
                </Link>
              </li>
              <li>
                <Link 
                  to="/foerdermittel/regional" 
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Regionale Förderung
                </Link>
              </li>
              <li>
                <Link 
                  to="/glossar" 
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Glossar
                </Link>
              </li>
              <li>
                <Link 
                  to="/kostenrechner" 
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Kostenrechner
                </Link>
              </li>
              <li>
                <Link to="/referenzen" className="text-stone-300 hover:text-white transition-colors">Referenzen</Link>
              </li>
              <li>
                <Link to="/sanierungschecklisten" className="text-stone-300 hover:text-white transition-colors">Sanierungschecklisten</Link>
              </li>
              <li>
                <Link to="/kellersanierung" className="text-stone-300 hover:text-white transition-colors">Kellersanierung</Link>
              </li>
              <li>
                <Link to="/dachausbau" className="text-stone-300 hover:text-white transition-colors">Dachausbau</Link>
              </li>
              <li>
                <Link to="/gartengestaltung" className="text-stone-300 hover:text-white transition-colors">Gartengestaltung</Link>
              </li>
            </ul>
          </div>

          {/* Calculators */}
          <div>
            <h4 className="font-semibold mb-4">Rechner & Tools</h4>
            <ul className="space-y-2">
              {calculatorsCatalog.slice(0, 7).map((c) => (
                <li key={c.id}>
                  <Link to={c.route} className="text-stone-300 hover:text-white transition-colors">
                    {c.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/rechner" className="text-white font-medium hover:text-primary transition-colors">
                  Alle Rechner →
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Social */}
          <div>
            <h4 className="font-semibold mb-4">Rechtliches</h4>
            <ul className="space-y-2 mb-6">
              <li>
                <Link to={siteConfig.socialLinks.impressum} className="text-stone-300 hover:text-white transition-colors">
                  Impressum
                </Link>
              </li>
              <li>
                <Link to={siteConfig.socialLinks.datenschutz} className="text-stone-300 hover:text-white transition-colors">
                  Datenschutz
                </Link>
              </li>
              <li>
                <Link to={siteConfig.socialLinks.kontakt} className="text-stone-300 hover:text-white transition-colors">
                  Kontakt
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('open-cookie-settings'))}
                  className="text-stone-300 hover:text-white transition-colors"
                >
                  Cookie-Einstellungen
                </button>
              </li>
            </ul>

            {/* Social Media */}
            <div className="flex space-x-4" role="list" aria-label="Social Media Links">
              {siteConfig.socialLinks.newsletter && (
                <Link 
                  to={siteConfig.socialLinks.newsletter} 
                  className="text-stone-300 hover:text-white transition-colors"
                  aria-label="Newsletter abonnieren"
                >
                  <Mail size={20} aria-hidden="true" />
                </Link>
              )}
              {siteConfig.socialLinks.instagram && (
                <a 
                  href={siteConfig.socialLinks.instagram} 
                  className="text-stone-300 hover:text-white transition-colors"
                  aria-label="Besuchen Sie uns auf Instagram"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram size={20} aria-hidden="true" />
                </a>
              )}
              {siteConfig.socialLinks.facebook && (
                <a 
                  href={siteConfig.socialLinks.facebook} 
                  className="text-stone-300 hover:text-white transition-colors"
                  aria-label="Besuchen Sie uns auf Facebook"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Facebook size={20} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-stone-300">
          <p>&copy; {new Date().getFullYear()} {siteConfig.projectName}. Alle Rechte vorbehalten.</p>
          <p className="mt-2 text-xs"><a href="https://ahansdampf.de" rel="nofollow" className="underline underline-offset-4">Website: A Hansdampf</a></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
