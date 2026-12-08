import type { Metadata, Viewport } from "next";
import "../fonts.css";
import "lenis/dist/lenis.css";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RevealObserver } from "@/components/RevealObserver";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: {
    default: "iFindHouse — Rent, stay or find an office",
    template: "%s · iFindHouse",
  },
  description:
    "Find iFindHouse-verified long-stay homes and office spaces in one clear, broker-free property platform.",
  icons: { icon: "/assets/logo-green.png" },
  metadataBase: new URL("https://ifindhouse.in"),
  openGraph: {
    type: "website",
    siteName: "iFindHouse",
    title: "iFindHouse — Verified Homes and Offices",
    description: "Find verified homes for rent and office spaces with iFindHouse.",
    url: "https://ifindhouse.in/",
    images: [
      {
        url: "https://ifindhouse.in/og-image.png",
        width: 1738,
        height: 905,
        alt: "iFindHouse — Verified Homes and Offices",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "iFindHouse — Verified Homes and Offices",
    description: "Find verified homes for rent and office spaces with iFindHouse.",
    images: ["https://ifindhouse.in/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#14453b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <noscript>
          <style>{".reveal{opacity:1;transform:none}"}</style>
        </noscript>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ScrollProgress />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <SmoothScroll />
        <RevealObserver />
      </body>
    </html>
  );
}
