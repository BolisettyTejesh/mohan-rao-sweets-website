import { useStore } from './context/StoreContext';
import { useLanguage } from './i18n/LanguageContext';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { QuickMenu } from './components/QuickMenu';
import { Hero } from './components/Hero';
import { HeritageTicker } from './components/HeritageTicker';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { About } from './components/About';
import { SweetGallery } from './components/SweetGallery';
import { WhyChooseUs } from './components/WhyChooseUs';
import { TaglineReveal } from './components/TaglineReveal';
import { Occasions } from './components/Occasions';
import { Location } from './components/Location';
import { Contact } from './components/Contact';
import { ThankYou } from './components/ThankYou';
import { Footer } from './components/Footer';
import { MobileCallBar } from './components/MobileCallBar';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderPage } from './pages/OrderPage';
import { InvoicePage } from './pages/InvoicePage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const { t, isTransitioning } = useLanguage();
  const { routePath } = useStore();

  // Independent standalone layout for /admin (no customer header, nav, footer, or welcome overlay)
  if (routePath === '/admin' || routePath.startsWith('/admin/')) {
    return (
      <div className="min-h-screen bg-cream text-cocoa">
        <AdminPage />
      </div>
    );
  }

  const renderMain = () => {
    if (routePath === '/cart') return <CartPage />;
    if (routePath === '/checkout') return <CheckoutPage />;
    if (routePath === '/order') return <OrderPage />;
    if (routePath === '/invoice') return <InvoicePage />;

    return (
      <>
        <Hero />
        <HeritageTicker />
        <About />
        <SweetGallery />
        <TaglineReveal />
        <WhyChooseUs />
        <Occasions />
        <Location />
        <Contact />
        <ThankYou />
      </>
    );
  };

  return (
    <div className="min-h-screen bg-cream text-cocoa">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-burgundy focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-surface print:hidden"
      >
        {t.accessibility.skipToContent}
      </a>

      <WelcomeOverlay />
      <ScrollProgressBar />
      <Navbar />
      <CartDrawer />

      <main
        id="main-content"
        className={`transition-opacity duration-200 ease-out ${
          isTransitioning ? 'opacity-65' : 'opacity-100'
        }`}
      >
        {renderMain()}
      </main>

      <Footer />
      <QuickMenu />
      <MobileCallBar />
    </div>
  );
}
