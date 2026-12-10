import type { Metadata } from "next";
import { Analytics } from "@/landing/components/Analytics";
import { Footer } from "@/landing/components/Footer";
import { FormSection } from "@/landing/components/FormSection";
import { ModeProvider } from "@/landing/components/ModeProvider";
import { SeatsProvider } from "@/landing/components/SeatsProvider";
import { StickyCta } from "@/landing/components/StickyCta";
import { TenantFormSection } from "@/landing/components/TenantFormSection";
import { TopBar } from "@/landing/components/TopBar";
import { v2 } from "@/landing/v2/copy";
import { V2How } from "@/landing/v2/V2How";
import { V2Start } from "@/landing/v2/V2Start";
import { V2Direct, V2Top } from "@/landing/v2/V2Top";
import { VariantProvider } from "@/landing/v2/VariantContext";
import "./v2.css";

// A second layout for the client to compare; kept out of search so it doesn't compete with "/".
export const metadata: Metadata = {
  title: v2.meta.title,
  description: v2.meta.description,
  robots: { index: false, follow: false },
};

/**
 * Alternative landing page (/v2): the client's own layout and order, built from the same parts as
 * the main page (top bar, live counter, owner/tenant forms, analytics). Forms behave the same;
 * on this page the tenant types area tags and both see a full "posted" preview card.
 */
export default function LandingV2() {
  return (
    <SeatsProvider>
      <ModeProvider>
        <VariantProvider variant="v2">
          <div className="v2">
            <TopBar />
            <main id="main">
              <V2Top />
              <V2Direct />
              <V2How />
              <V2Start />
              <FormSection />
              <TenantFormSection />
            </main>
            <Footer />
            <StickyCta />
            <Analytics />
          </div>
        </VariantProvider>
      </ModeProvider>
    </SeatsProvider>
  );
}
