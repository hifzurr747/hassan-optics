import type { Metadata, Viewport } from "next";
import "./globals.css";
import StoreLayout from "@/components/common/StoreLayout";
import { STORE_INFO } from "@/lib/constants";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0B1322",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://hassan-optics.netlify.app"),
  title: "Hassan Optics | Clear Vision • Better Life | Mianwali",
  description:
    "Hassan Optics (Faisal Plaza, Gulburg Chowk, Mianwali) - Premium prescription & zero-power frames, blue-cut computer glasses, polarized sunglasses & contact lenses with nationwide Cash on Delivery (COD).",
  icons: {
    icon: "/images/hassan-logo.png",
    apple: "/images/hassan-logo.png",
  },
  openGraph: {
    title: "Hassan Optics | Clear Vision • Better Life | Mianwali",
    description:
      "Try frames live on your face with AI Virtual Mirror! Eyeglasses, Blue-Cut Computer Glasses, Prescription Lenses & Polarized Sunglasses with Nationwide COD.",
    url: "https://hassan-optics.netlify.app",
    siteName: "Hassan Optics",
    images: ["/images/hassan-full-logo.png"],
    locale: "en_PK",
    type: "website",
  },
  keywords: [
    "Hassan Optics",
    "Mianwali Optician",
    "Faisal Plaza Mianwali",
    "Blue light glasses Pakistan",
    "Prescription glasses online Pakistan",
    "Eyeglasses Mianwali",
    "Sunglasses Cash on Delivery",
    "Contact Lenses Pakistan",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: STORE_INFO.name,
    image: "https://hassan-optics.netlify.app/images/hassan-full-logo.png",
    telephone: "+92-311-0073721",
    email: STORE_INFO.email,
    url: "https://hassan-optics.netlify.app",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Faisal Plaza, Gulburg Chowk",
      addressLocality: "Mianwali",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    openingHours: ["Mo-Th 10:00-21:00", "Fr 15:00-21:00", "Sa 10:00-21:00"],
    priceRange: "PKR 1,200 - PKR 12,000",
  };

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-[#F15A24] selection:text-white font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <StoreLayout>{children}</StoreLayout>
      </body>
    </html>
  );
}
