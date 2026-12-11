import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { site } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://maisonlumiere.in",
  ),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description:
    "Maison Lumière is a luxury salon and spa in Bandra West, Mumbai. Hair, skin, makeup, nails, spa rituals and bridal — booked online with your choice of stylist.",
  keywords: [
    "luxury salon Mumbai",
    "hair salon Bandra",
    "spa Bandra West",
    "bridal makeup Mumbai",
    "nail salon Bandra",
    "hydrafacial Mumbai",
  ],
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description:
      "A luxury salon and spa in Bandra West, Mumbai. Book hair, skin, makeup, nails, spa and bridal appointments online.",
    type: "website",
    locale: "en_IN",
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description:
      "A luxury salon and spa in Bandra West, Mumbai. Book appointments online.",
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${cormorant.variable} ${jost.variable} min-h-dvh antialiased bg-background text-foreground`}
      >
        <TooltipProvider>
          <Toaster position="top-center" richColors />
          {children}
        </TooltipProvider>
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
