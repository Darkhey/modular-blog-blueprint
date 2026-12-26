import { Helmet } from 'react-helmet-async';
import CalculatorList from '@/components/home/CalculatorList';
import ContactSection from '@/components/home/ContactSection';
import FundingPreview from '@/components/home/FundingPreview';
import GuidesSection from '@/components/home/GuidesSection';
import HouseStory from '@/components/home/HouseStory';
import PartnerSection from '@/components/home/PartnerSection';
import PlaySection from '@/components/home/PlaySection';

const Index = () => (
    <div className="theme-haus bg-background text-foreground">
      <Helmet>
        <title>Sanieren & Sparen – Ratgeber für energieeffiziente Sanierung</title>
        <meta name="description" content="Praktische Tipps, Rechner & Förderinfos für Heizung, Dämmung, Solar und Smart Home – clever sanieren und sparen." />
        <link rel="canonical" href="https://sanierenundsparen.de/" />
        <meta property="og:title" content="Sanieren & Sparen – Ratgeber für energieeffiziente Sanierung" />
        <meta property="og:description" content="Praktische Tipps, Rechner und Fördermittel-Infos für Ihre Haussanierung. Heizung, Dämmung, Solar & Smart Home – alles auf einen Blick." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://sanierenundsparen.de/" />
      </Helmet>
      <HouseStory />
      <FundingPreview />
      <CalculatorList />
      <GuidesSection />
      <PlaySection />
      <PartnerSection />
      <ContactSection />
    </div>
);

export default Index;
