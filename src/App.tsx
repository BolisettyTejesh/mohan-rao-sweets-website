import { SiteHeader } from './components/shop/SiteHeader';
import { HeroSection } from './components/shop/HeroSection';
import { MarqueeStrip } from './components/shop/MarqueeStrip';
import { BestsellersSection } from './components/shop/BestsellersSection';
import { FullMenuSection } from './components/shop/FullMenuSection';
import { ExplodedViewSection } from './components/shop/ExplodedViewSection';
import { FreshMakingSection } from './components/shop/FreshMakingSection';
import { WhyHereSection } from './components/shop/WhyHereSection';
import { VisitUsSection } from './components/shop/VisitUsSection';
import { SiteFooter } from './components/shop/SiteFooter';
import { StickyMobileBar } from './components/shop/StickyMobileBar';

export default function App() {
  return (
    <div className="min-h-screen bg-[#FFF6E9] pb-20 text-[#3B2113] md:pb-0">
      <SiteHeader />
      <main>
        <HeroSection />
        <MarqueeStrip />
        <BestsellersSection />
        <FullMenuSection />
        <ExplodedViewSection />
        <FreshMakingSection />
        <WhyHereSection />
        <VisitUsSection />
      </main>
      <SiteFooter />
      <StickyMobileBar />
    </div>
  );
}
