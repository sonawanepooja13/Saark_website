import React, { useState } from 'react';
import Header from './components/Header';
import ShopCarousel from './components/ShopCarousel';
import IndustriesSection from './components/IndustriesSection';
import Reviews from './components/home/Reviews';
import BmsShowcase from './components/BmsShowcase';
import CtaBanner from './components/CtaBanner';
import Footer from './components/Footer';
import FloatingWidgets from './components/FloatingWidgets';
import ProductPage from './components/ProductPage';
import { QuoteModal } from './components/Modals';
import TrustStrip from './components/home/TrustStrip';
import Solve from './components/home/Solve';
import SeeItWork from './components/home/SeeItWork';
import Projects from './components/home/Projects';
import WhySaark from './components/home/WhySaark';
import Process from './components/home/Process';
import Resources from './components/home/Resources';
import Faq from './components/home/Faq';
import ProjectsPage from './components/pages/ProjectsPage';
import AboutPage from './components/pages/AboutPage';
import HeroShow from './components/home/HeroShow';
import { useRoute } from './lib/route';

export default function App() {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState(null);
  const route = useRoute();
  const product = route.startsWith('product/') ? route.slice(8) : '';

  const openQuote = (p = null) => {
    setQuoteProduct(p && p.model ? p : null);
    setQuoteOpen(true);
  };
  const ask = () => openQuote(null);

  return (
    <>
      <Header onOpenQuote={ask} />
      {/* The homepage stays in place behind a page, so going back is instant and lands where the visitor was.
          Order: problem, solution, proof, how we work, contact. */}
      <main hidden={!!route}>
        <HeroShow onOpenQuote={ask} />
        <TrustStrip />
        <Solve />
        <ShopCarousel onOpenQuote={openQuote} />
        <SeeItWork />
        <IndustriesSection />
        <Reviews />
        <BmsShowcase onOpenQuote={openQuote} />
        <Projects />
        <WhySaark />
        <Process />
        <Resources />
        <Faq />
      </main>
      {product && <ProductPage key={product} id={product} onOpenQuote={openQuote} />}
      {route === 'projects' && <ProjectsPage />}
      {route === 'about' && <AboutPage />}
      <CtaBanner onOpenQuote={ask} />
      <Footer />
      <FloatingWidgets onOpenQuote={ask} />
      <QuoteModal
        open={quoteOpen}
        selectedProduct={quoteProduct}
        onClose={() => {
          setQuoteOpen(false);
          setQuoteProduct(null);
        }}
      />
    </>
  );
}
