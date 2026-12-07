import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import {
  DEFAULT_DESCRIPTION,
  JOB_TITLE,
  PERSON_NAME,
  SAME_AS,
  SITE_NAME,
  SITE_URL,
  buildPageMetadata,
} from "@/lib/seo";

// Títulos (Geist/Inter Style) - Bold
const sans = Inter({ 
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["700"], // Carregando apenas o Bold como pedido para títulos
});

// Texto Geral (IBM Plex Mono)
const mono = IBM_Plex_Mono({ 
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"], // Pesos para leitura
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  authors: [{ name: PERSON_NAME, url: `${SITE_URL}/` }],
  creator: PERSON_NAME,
  ...buildPageMetadata({
    title: `${SITE_NAME} | ${JOB_TITLE}`,
    description: DEFAULT_DESCRIPTION,
    path: "/",
  }),
};

// Structured data for search engines and answer engines. Every value here is
// stated on the site itself (sidebar, hero, footer links).
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PERSON_NAME,
      alternateName: SITE_NAME,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/Pedro.jpg`,
      jobTitle: JOB_TITLE,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Curitiba",
        addressCountry: "BR",
      },
      sameAs: SAME_AS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${sans.variable} ${mono.variable} font-mono h-full antialiased`}>
        <script
          type="application/ld+json"
          // JSON.stringify output of a static object; escape "<" so the
          // payload can never close the script element.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}