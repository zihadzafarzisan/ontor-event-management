import type { Metadata } from "next";
import { Archivo, Archivo_Narrow } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

const archivoNarrow = Archivo_Narrow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo-narrow",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ontorevents.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ontor Event Management | Event Planning in Dhaka, Bangladesh",
    template: "%s | Ontor Event Management",
  },
  description:
    "Design your wedding, corporate summit, birthday party, or destination event online. Receive a free, itemised BDT quotation from Ontor Event Management across Dhaka, Cox's Bazar, and the Sundarbans.",
  keywords: [
    "event management Dhaka",
    "wedding planner Bangladesh",
    "corporate event management Dhaka",
    "event decoration Banani",
    "destination wedding Cox's Bazar",
    "Sundarbans corporate retreat",
    "BDT event quotation",
  ],
  alternates: {
    canonical: SITE_URL,
    languages: {
      en: SITE_URL,
      bn: `${SITE_URL}?lang=bn`,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_BD",
    alternateLocale: ["bn_BD"],
    url: SITE_URL,
    siteName: "Ontor Event Management",
    title: "Ontor Event Management | Your Event. We Do It Your Way.",
    description:
      "Full-service event planning in Dhaka, Cox's Bazar & Sundarbans. Design your occasion online and get a free, transparent itemised BDT quotation.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ontor Event Management | Event Planning in Dhaka, Bangladesh",
    description:
      "Design your wedding, corporate summit, birthday, or destination event online and receive a free itemised BDT quotation.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#organization`,
      name: "Ontor Event Management",
      alternateName: "অন্তর ইভেন্ট ম্যানেজমেন্ট",
      url: SITE_URL,
      telephone: "+8801700000000",
      email: "contact@ontorevents.com",
      priceRange: "BDT",
      description:
        "Full-service event management company in Banani, Dhaka serving weddings, corporate summits, exhibitions, birthdays, and destination events in Cox's Bazar and the Sundarbans.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Banani",
        addressLocality: "Dhaka",
        postalCode: "1213",
        addressCountry: "BD",
      },
      areaServed: [
        { "@type": "City", name: "Dhaka" },
        { "@type": "Place", name: "Cox's Bazar" },
        { "@type": "Place", name: "Sundarbans, Khulna" },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Saturday",
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
          ],
          opens: "09:00",
          closes: "18:00",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Ontor Event Management",
      inLanguage: ["en", "bn"],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${archivoNarrow.variable}`}>
      <head>
        <link rel="describedby" href="/llms.txt" type="text/markdown" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
