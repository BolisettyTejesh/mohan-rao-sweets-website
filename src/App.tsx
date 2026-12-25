import { useLanguage } from './i18n/LanguageContext';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { SweetGallery } from './components/SweetGallery';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Occasions } from './components/Occasions';
import { Location } from './components/Location';
import { Contact } from './components/Contact';
import { ThankYou } from './components/ThankYou';
import { Footer } from './components/Footer';
import { MobileCallBar } from './components/MobileCallBar';

export default function App() {
  const { t, isTransitioning } = useLanguage();

  return (
    <div className="min-h-screen bg-cream text-cocoa">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-burgundy focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-surface"
      >
        {t.accessibility.skipToContent}
      </a>

      <WelcomeOverlay />
      <Navbar />

      <main
        id="main-content"
        className={`transition-opacity duration-200 ease-out ${
          isTransitioning ? 'opacity-65' : 'opacity-100'
        }`}
      >
        <Hero />
        <About />
        <SweetGallery />
        <WhyChooseUs />
        <Occasions />
        <Location />
        <Contact />
        <ThankYou />
      </main>

      <Footer />
      <MobileCallBar />
    </div>
  );
}
