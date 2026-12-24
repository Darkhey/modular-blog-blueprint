
import { useState, useEffect, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import HouseLogo from './HouseLogo';
import { Menu, Search, X } from 'lucide-react';
import { siteConfig } from '@/config/site.config';
import { calculatorsCatalog, calculatorCategories } from '@/data/calculatorsCatalog';
import { supabase } from '@/integrations/supabase/client';
import { Session } from '@supabase/supabase-js';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import HeaderSearchBar from "@/components/layout/HeaderSearchBar";


const ListItem = forwardRef<
  ElementRef<typeof Link>,
  ComponentPropsWithoutRef<typeof Link> & { title: string }
>(({ className, title, children, to, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          to={to}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

const Header = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<{ role: string } | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setSearchOpen(false), [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      const fetchProfile = async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (!error && data) {
          setProfile(data);
        }
      };
      fetchProfile();
    } else {
      setProfile(null);
    }
  }, [session]);

  const toolsItems = [
    { title: "Smart Home Produkte", to: "/smart-home-produkte", description: "Produktvergleich: Thermostate, Sensoren & Steuerungen" },
    { title: "Sanierungscheck", to: "/sanierungscheck", description: "In 6 Schritten zur persönlichen Sanierungsempfehlung" },
    { title: "Badezimmer-Sanierung", to: "/badezimmer-sanierung", description: "Kosten, Ablauf & Checkliste für Ihre Badsanierung" },
    { title: "Barrierefreies Wohnen", to: "/barrierefreies-wohnen", description: "Maßnahmen, Kosten & KfW-Förderung" },
    { title: "Elektroinstallation", to: "/elektroinstallation", description: "Kosten, Sicherheit & Smart-Home-Vorbereitung" },
    { title: "Schimmelbeseitigung", to: "/schimmelbeseitigung", description: "Ursachen, Kosten & Prävention" },
    { title: "Kellersanierung", to: "/kellersanierung", description: "Abdichtung, Dämmung & Ausbau" },
    { title: "Dachausbau", to: "/dachausbau", description: "Kosten, Genehmigung & Dämmung" },
    { title: "Gartengestaltung", to: "/gartengestaltung", description: "Planung, Kosten & Ideen" },
    { title: "Sanierungschecklisten", to: "/sanierungschecklisten", description: "Interaktive Checklisten für jede Sanierungsphase" },
  ];

  const wissenswertesItems = [
    { title: "Externe Links & Portale", to: "/wissenswertes/links", description: "Kuratierte Sammlung wichtiger Websites und Portale" },
    { title: "Rechner & Tools", to: "/wissenswertes/tools", description: "Interaktive Berechnungstools und Planungshilfen" },
    { title: "Downloads & Checklisten", to: "/wissenswertes/downloads", description: "Kostenlose PDFs und Excel-Vorlagen" },
    { title: "Videos & Tutorials", to: "/wissenswertes/videos", description: "Lehrreiche Videos und Schritt-für-Schritt Anleitungen" },
    { title: "Community & Erfahrungen", to: "/wissenswertes/community", description: "Erfolgsgeschichten und Erfahrungsaustausch" },
    { title: "Hersteller & Experten", to: "/wissenswertes/experten", description: "Energieberater-Suche und Hersteller-Verzeichnis" }
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-background focus:text-primary focus:px-4 focus:py-2 focus:rounded-md focus:shadow-lg focus:ring-2 focus:ring-primary"
      >
        Zum Hauptinhalt springen
      </a>

      <header
        role="banner"
        className={cn(
          "theme-haus sticky top-0 z-50 border-b text-foreground transition-[background-color,box-shadow,border-color] duration-300",
          scrolled
            ? "bg-background shadow-sm border-border"
            : "bg-background border-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2.5 group" aria-label="Sanieren & Sparen – Startseite">
              <HouseLogo className="h-10 w-10 shrink-0" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground">
                  Sanieren <span className="text-terra">&amp;</span> Sparen
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-muted-foreground">
                  Ratgeber &amp; Rechner
                </span>
              </span>
            </Link>

            {/* Mobile actions */}
            <div className="flex items-center gap-1 lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11"
                aria-label={searchOpen ? 'Suche schließen' : 'Suche öffnen'}
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((open) => !open)}
              >
                {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </Button>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-11 w-11" aria-label="Menü öffnen">
                    <Menu className="w-6 h-6" />
                  </Button>
                </SheetTrigger>
              <SheetContent side="left" className="theme-haus overflow-y-auto pt-10 text-foreground">
                <nav className="flex flex-col space-y-4">
                  {siteConfig.navigation.map((item) => (
                    'isDropdown' in item && item.isDropdown ? (
                      <div key={item.name} className="space-y-2">
                        <span className="font-semibold text-lg">{item.name}</span>
                        <div className="ml-2 flex flex-col space-y-1">
                          {siteConfig.contentTopics.map((topic) => (
                            <SheetClose asChild key={topic.id}>
                              <Link to={topic.seoUrl} className="text-sm">{topic.name}</Link>
                            </SheetClose>
                          ))}
                          <SheetClose asChild>
                            <Link to="/smart-home-produkte" className="text-sm">Smart Home Produkte</Link>
                          </SheetClose>
                        </div>
                      </div>
                    ) : item.name === 'Wissenswertes' ? (
                      <div key={item.name} className="space-y-2">
                        <span className="font-semibold text-lg">{item.name}</span>
                        <div className="ml-2 flex flex-col space-y-1">
                          {wissenswertesItems.map((wissenswertesItem) => (
                            <SheetClose asChild key={wissenswertesItem.to}>
                              <Link to={wissenswertesItem.to} className="text-sm">{wissenswertesItem.title}</Link>
                            </SheetClose>
                          ))}
                        </div>
                      </div>
                    ) : item.name === 'Rechner' ? (
                      <div key={item.name} className="space-y-2">
                        <SheetClose asChild>
                          <Link to="/rechner" className="font-semibold text-lg">Rechner & Tools</Link>
                        </SheetClose>
                        <div className="ml-2 flex flex-col space-y-1">
                          {calculatorsCatalog.slice(0, 8).map((calc) => (
                            <SheetClose asChild key={calc.id}>
                              <Link to={calc.route} className="text-sm">{calc.title}</Link>
                            </SheetClose>
                          ))}
                          <SheetClose asChild>
                            <Link to="/rechner" className="text-sm font-medium text-primary">Alle Rechner →</Link>
                          </SheetClose>
                        </div>
                      </div>
                    ) : (
                      <SheetClose asChild key={item.name}>
                        <Link to={item.href} className="font-semibold text-lg">{item.name}</Link>
                      </SheetClose>
                    )
                  ))}
                  {profile?.role === 'admin' && (
                    <div className="space-y-2">
                      <SheetClose asChild><Link to="/admin" className="font-semibold text-lg">Admin Dashboard</Link></SheetClose>
                      <SheetClose asChild><Link to="/admin/blog" className="font-semibold text-lg">Blog-Verwaltung</Link></SheetClose>
                      <SheetClose asChild><Link to="/admin/blog/generator" className="font-semibold text-lg">Blog Generator</Link></SheetClose>
                    </div>
                  )}
                  {session && profile?.role !== 'admin' && (
                    <SheetClose asChild><Link to="/dashboard" className="font-semibold text-lg">Dashboard</Link></SheetClose>
                  )}
                  {!session && (
                    <SheetClose asChild><Link to="/auth" className="font-semibold text-lg">Login</Link></SheetClose>
                  )}
                </nav>
              </SheetContent>
              </Sheet>
            </div>



            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center">
              <NavigationMenu>
                <NavigationMenuList>
                  {siteConfig.navigation.map((item) => (
                    <NavigationMenuItem key={item.name}>
                      {'isDropdown' in item && item.isDropdown ? (
                        <>
                          <NavigationMenuTrigger>{item.name}</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                          {siteConfig.contentTopics.map((topic) => (
                                <ListItem key={topic.id} to={topic.seoUrl} title={topic.name}>{topic.description}</ListItem>
                              ))}
                              <ListItem to="/smart-home-produkte" title="Smart Home Produkte">Produktvergleich: Thermostate, Sensoren & Steuerungen</ListItem>
                            </ul>
                          </NavigationMenuContent>
                        </>
                      ) : item.name === 'Wissenswertes' ? (
                        <>
                          <NavigationMenuTrigger>{item.name}</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                              {wissenswertesItems.map((w) => (
                                <ListItem key={w.to} to={w.to} title={w.title}>{w.description}</ListItem>
                              ))}
                            </ul>
                          </NavigationMenuContent>
                        </>
                      ) : item.name === 'Rechner' ? (
                        <>
                          <NavigationMenuTrigger>{item.name}</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <div className="w-[680px] p-4">
                              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                                {calculatorCategories.map((cat) => {
                                  const items = calculatorsCatalog.filter((c) => c.category === cat.id);
                                  if (items.length === 0) return null;
                                  return (
                                    <div key={cat.id}>
                                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                                        {cat.label}
                                      </p>
                                      <ul className="space-y-1">
                                        {items.map((c) => (
                                          <li key={c.id}>
                                            <NavigationMenuLink asChild>
                                              <Link
                                                to={c.route}
                                                className="block rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                                              >
                                                <span className="font-medium">{c.title}</span>
                                              </Link>
                                            </NavigationMenuLink>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="mt-4 pt-3 border-t">
                                <NavigationMenuLink asChild>
                                  <Link
                                    to="/rechner"
                                    className="inline-flex items-center text-sm font-semibold text-primary hover:underline"
                                  >
                                    → Zum Rechner-Hub mit allen Tools
                                  </Link>
                                </NavigationMenuLink>
                              </div>
                            </div>
                          </NavigationMenuContent>
                        </>
                      ) : (
                        <NavigationMenuLink asChild>
                          <Link to={item.href} className={navigationMenuTriggerStyle()}>{item.name}</Link>
                        </NavigationMenuLink>
                      )}
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>

              <div className="flex items-center space-x-2 ml-4">
                <Link
                  to="/suche"
                  aria-label="Suche"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                >
                  <Search className="w-4 h-4" />
                </Link>
                {profile?.role === 'admin' && (
                  <>
                    <Link to="/admin" className={cn(navigationMenuTriggerStyle(), 'bg-transparent hover:text-primary font-semibold')}>Admin Dashboard</Link>
                    <Link to="/admin/blog" className={cn(navigationMenuTriggerStyle(), 'bg-transparent hover:text-primary font-semibold')}>Blog-Verwaltung</Link>
                    <Link to="/admin/blog/generator" className={cn(navigationMenuTriggerStyle(), 'bg-transparent hover:text-primary font-semibold')}>Blog Generator</Link>
                  </>
                )}
                {session && profile?.role !== 'admin' && (
                  <Link to="/dashboard" className={cn(navigationMenuTriggerStyle(), 'bg-transparent hover:text-primary font-semibold')}>Dashboard</Link>
                )}
                {!session && (
                  <Link to="/auth" className="px-3 py-1 bg-primary/10 text-primary rounded-md font-medium ml-2 hover:bg-primary/20 transition text-sm">
                    Login
                  </Link>
                )}
              </div>
            </nav>
          </div>

          {searchOpen && <HeaderSearchBar />}
        </div>

      </header>
    </>
  );
};

export default Header;
