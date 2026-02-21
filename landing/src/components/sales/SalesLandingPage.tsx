'use client';

import SalesNavbar from './SalesNavbar';
import SalesHero from './SalesHero';
import SalesMarqueeStrip from './SalesMarqueeStrip';
import ProblemSection from './ProblemSection';
import TransitionSection from './TransitionSection';
import SolutionSection from './SolutionSection';
import ContentSection from './ContentSection';
import BenefitsSection from './BenefitsSection';
import SalesTestimonials from './SalesTestimonials';
import SalesPricing from './SalesPricing';
import BonusSection from './BonusSection';
import FAQSection from './FAQSection';
import SalesFooter from './SalesFooter';
import StickyMobileCTA from './StickyMobileCTA';

export default function SalesLandingPage() {
  return (
    <main className="min-h-screen text-warm overflow-x-hidden font-body">
      <SalesNavbar />
      {/* PAIN — Dark sections */}
      <SalesHero />
      <SalesMarqueeStrip />
      <ProblemSection />
      {/* BRIDGE — Dark→Warm transition */}
      <TransitionSection />
      {/* HOPE — Warm sections */}
      <SolutionSection />
      <ContentSection />
      <BenefitsSection />
      <SalesTestimonials />
      {/* ACTION — Dark pricing */}
      <SalesPricing />
      {/* Back to warm */}
      <BonusSection />
      <FAQSection />
      {/* Dark footer */}
      <SalesFooter />
      <StickyMobileCTA />
    </main>
  );
}
