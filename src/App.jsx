import React, { useState } from 'react';
import Header from './components/Header';
import HeroCarousel from './components/HeroCarousel';
import StatsStrip from './components/StatsStrip';
import AboutSection from './components/AboutSection';
import IndustriesSection from './components/IndustriesSection';
import ApplicationsSection from './components/ApplicationsSection';
import ShopCarousel from './components/ShopCarousel';
import PanelGallery from './components/PanelGallery';
import ReviewsCarousel from './components/ReviewsCarousel';
import VideoTestimonials from './components/VideoTestimonials';
import ClientsSection from './components/ClientsSection';
import WhyChooseUs from './components/WhyChooseUs';
import CertificatesSection from './components/CertificatesSection';
import BlogsSection from './components/BlogsSection';
import ToolsAndGuides from './components/ToolsAndGuides';
import CtaBanner from './components/CtaBanner';
import Footer from './components/Footer';
import FloatingWidgets from './components/FloatingWidgets';
import { QuoteModal, LoginModal } from './components/Modals';

export default function App() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState(null);
  const [loginState, setLoginState] = useState({ open: false, mode: 'customer' });

  const openQuote = (product = null) => {
    setQuoteProduct(product && product.model ? product : null);
    setQuoteOpen(true);
  };
  const openLogin = (mode = 'customer') => setLoginState({ open: true, mode });

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-800">
      <Header
        onOpenQuote={() => openQuote(null)}
        onOpenLogin={openLogin}
      />

      <main className="flex-1">
        <HeroCarousel onOpenQuote={() => openQuote(null)} />
        <StatsStrip />
        <AboutSection />
        <IndustriesSection />
        <ApplicationsSection />
        <ShopCarousel onOpenQuote={openQuote} />
        <PanelGallery />
        <ReviewsCarousel />
        <VideoTestimonials />
        <ClientsSection />
        <WhyChooseUs />
        <CertificatesSection />
        <BlogsSection />
        <ToolsAndGuides />
        <CtaBanner onOpenQuote={() => openQuote(null)} />
      </main>

      <Footer />
      <FloatingWidgets onOpenQuote={() => openQuote(null)} />

      <QuoteModal
        open={quoteOpen}
        selectedProduct={quoteProduct}
        onClose={() => {
          setQuoteOpen(false);
          setQuoteProduct(null);
        }}
      />
      <LoginModal
        open={loginState.open}
        mode={loginState.mode}
        onClose={() => setLoginState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
