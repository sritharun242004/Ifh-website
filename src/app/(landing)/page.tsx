import { Analytics } from "@/landing/components/Analytics";
import { Footer } from "@/landing/components/Footer";
import { FormSection } from "@/landing/components/FormSection";
import { Hero } from "@/landing/components/Hero";
import { Intro } from "@/landing/components/Intro";
import { ModeProvider } from "@/landing/components/ModeProvider";
import { PrivacySection } from "@/landing/components/PrivacySection";
import { SeatsProvider } from "@/landing/components/SeatsProvider";
import { StickyCta } from "@/landing/components/StickyCta";
import { TenantFormSection } from "@/landing/components/TenantFormSection";
import { TopBar } from "@/landing/components/TopBar";
import { ZeroReveal } from "@/landing/components/ZeroReveal";

/**
 * One page for everyone; only the form has a mode. The switch at the top of the form card swaps
 * the owner form (#lock) for the tenant requirement form (#need) — see ModeProvider.
 */
export default function LandingPage() {
  return (
    <SeatsProvider>
      <ModeProvider>
        <Intro />
        <TopBar />
        <main id="main">
          <Hero />
          <ZeroReveal />
          <PrivacySection />
          <FormSection />
          <TenantFormSection />
        </main>
        <Footer />
        <StickyCta />
        <Analytics />
      </ModeProvider>
    </SeatsProvider>
  );
}
