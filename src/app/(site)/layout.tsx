import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Manrope, Montserrat } from "next/font/google";
import "lenis/dist/lenis.css";
import "../globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RevealObserver } from "@/components/RevealObserver";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SmoothScroll } from "@/components/SmoothScroll";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken",
  display: "swap",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IFH Connects — Rent, stay or find an office",
    template: "%s · IFH Connects",
  },
  description:
    "Find IFH-verified long-stay homes and office spaces in one clear, broker-free property platform.",
  icons: { icon: "/assets/logo-green.png" },
  metadataBase: new URL("https://ifindhouse.in"),
  openGraph: {
    type: "website",
    siteName: "IFH Connects",
    title: "IFH Connects — Verified Homes and Offices",
    description: "Find verified homes for rent and office spaces with IFH Connects.",
    url: "https://ifindhouse.in/",
    images: [
      {
        url: "https://ifindhouse.in/og-image.png",
        width: 1738,
        height: 905,
        alt: "IFH Connects — Verified Homes and Offices",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IFH Connects — Verified Homes and Offices",
    description: "Find verified homes for rent and office spaces with IFH Connects.",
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
    <html lang="en-IN" className={`${manrope.variable} ${hanken.variable} ${montserrat.variable}`}>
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
