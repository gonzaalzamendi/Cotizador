import SiteHeader from '@/components/home/SiteHeader';
import HeroSection from '@/components/home/HeroSection';
import TrustBand from '@/components/home/TrustBand';
import HowItWorks from '@/components/home/HowItWorks';
import Coverages from '@/components/home/Coverages';
import SiteFooter from '@/components/home/SiteFooter';
import WhatsAppButton from '@/components/home/WhatsAppButton';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <HeroSection />
        <TrustBand />
        <HowItWorks />
        <Coverages />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
