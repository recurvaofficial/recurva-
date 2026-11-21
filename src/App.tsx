import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { SmoothScroll } from './animations/SmoothScroll';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { TrustStrip } from './components/TrustStrip';
import { Services } from './components/Services';
import { Process } from './components/Process';
import { Pricing } from './components/Pricing';
import { Work } from './components/Work';
import { About } from './components/About';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import RecurvaFX from './fx/RecurvaFX';
import { PortalApp } from './portal/PortalApp';

export const App: React.FC = () => {
  const [isPortalRoute, setIsPortalRoute] = useState(() => {
    return (
      window.location.pathname.startsWith('/portal') ||
      window.location.hash.startsWith('#portal') ||
      new URLSearchParams(window.location.search).has('mode')
    );
  });

  useEffect(() => {
    const handleLocationChange = () => {
      setIsPortalRoute(
        window.location.pathname.startsWith('/portal') ||
        window.location.hash.startsWith('#portal') ||
        new URLSearchParams(window.location.search).has('mode')
      );
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  if (isPortalRoute) {
    return (
      <ThemeProvider>
        <PortalApp />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <SmoothScroll>
        {/* Sticky Header Nav with sliding active underline & theme switcher */}
        <Nav />

        {/* Main Single-page Content */}
        <main id="main-content">
          <Hero />
          <TrustStrip />
          <Services />
          <Process />
          <Pricing />
          <Work />
          <About />
          <FAQ />
          <FinalCTA />
        </main>

        {/* Global Footer */}
        <Footer />

        {/* Floating WhatsApp Quick Action Button */}
        <WhatsAppButton />

        {/* recurva scroll experience drop-in effects */}
        <RecurvaFX />
      </SmoothScroll>
    </ThemeProvider>
  );
};

export default App;
