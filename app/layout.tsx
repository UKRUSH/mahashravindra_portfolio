import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { MailtoFallback } from "@/components/MailtoFallback";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { whatsappFor } from "@/content/portfolio";
import { allowIndexing, baseOpenGraph, hasSiteUrl, siteUrl, siteVerification } from "@/lib/site-url";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const defaultTitle = "Mahesh Ravindra — Business Strategy & AI Leadership";
// Brief §12.1 wording, with the location added for local search intent.
const defaultDescription =
  "Mahesh Ravindra, Founder & CEO of BIZmaster Solutions in Colombo, Sri Lanka. Explore his work in business architecture, AI automation, and corporate growth.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s — Mahesh Ravindra",
  },
  description: defaultDescription,
  applicationName: "Mahesh Ravindra",
  authors: [{ name: "Mahesh Ravindra", ...(hasSiteUrl && { url: siteUrl }) }],
  creator: "Mahesh Ravindra",
  publisher: "Mahesh Ravindra",
  category: "business",
  keywords: [
    "Mahesh Ravindra",
    "BIZmaster Solutions",
    "AI automation Sri Lanka",
    "business strategy consultant Sri Lanka",
    "AI business transformation",
    "agentic ERP",
    "SME growth",
    "keynote speaker AI Sri Lanka",
  ],
  ...(hasSiteUrl && { alternates: { canonical: "/" } }),
  openGraph: {
    type: "profile",
    firstName: "Mahesh",
    lastName: "Ravindra",
    ...baseOpenGraph,
    title: defaultTitle,
    description: defaultDescription,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: defaultTitle, description: defaultDescription },
  // Previews and unconfigured deployments stay out of search results. On
  // indexed builds, allow large image previews and full-length snippets.
  robots: allowIndexing
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
      }
    : { index: false, follow: false },
  verification: siteVerification,
};

export const viewport: Viewport = {
  themeColor: "#5d0e8b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme starts light on the server; themeScript swaps in a saved
    // preference before paint, so the DOM legitimately differs at hydration.
    <html lang="en" className={inter.variable} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <MailtoFallback whatsapp={whatsappFor()} />
      </body>
    </html>
  );
}
