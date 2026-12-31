import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/landing/Hero';
import StatsBar from '../components/landing/StatsBar';
import DomainsGrid from '../components/landing/DomainsGrid';
import HowItWorks from '../components/landing/HowItWorks';
import Benefits from '../components/landing/Benefits';
import FAQ from '../components/landing/FAQ';
import CTASection from '../components/landing/CTASection';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <StatsBar />
        <DomainsGrid />
        <HowItWorks />
        <Benefits />
        <FAQ />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
