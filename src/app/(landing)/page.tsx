import { Footer } from "@/landing/components/Footer";
import { FormSection } from "@/landing/components/FormSection";
import { Hero } from "@/landing/components/Hero";
import { Intro } from "@/landing/components/Intro";
import { ModeProvider } from "@/landing/components/ModeProvider";
import { PrivacySection } from "@/landing/components/PrivacySection";
import { SeatsProvider } from "@/landing/components/SeatsProvider";
import { StickyCta } from "@/landing/components/StickyCta";
import { TenantFormSection } from "@/landing/components/TenantFormSection";
import { TenantSteps } from "@/landing/components/TenantSteps";
import { TopBar } from "@/landing/components/TopBar";
import { ZeroReveal } from "@/landing/components/ZeroReveal";
import { config } from "@/landing/config";
import { findSlotImage } from "@/landing/lib/slots";

/**
 * One page, two modes (switch in the top bar): owners list a house for free, tenants post what
 * they need. Both versions of each mode-specific section are rendered here; CSS shows the active
 * one (see ModeProvider). The broker-fee reveal is shared — it is true for both sides.
 */
export default function LandingPage() {
  // Resolved on the server (file lookup), passed down to the client-side phone mock.
  const homePhotos = config.privacyPhotos.map((p) => findSlotImage(p.slot));
  return (
    <SeatsProvider>
      <ModeProvider>
        <Intro />
        <TopBar />
        <main id="main">
          <Hero />
          <Hero variant="tenant" />
          <ZeroReveal />
          <PrivacySection photos={homePhotos} />
          <TenantSteps />
          <FormSection />
          <TenantFormSection />
        </main>
        <Footer />
        <StickyCta />
      </ModeProvider>
    </SeatsProvider>
  );
}
