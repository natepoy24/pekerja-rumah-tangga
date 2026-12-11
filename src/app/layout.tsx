import type { Metadata } from "next";
import { Suspense } from "react";
import { ebGaramond, geist } from "./fonts";
import "./globals.css";
import { getCompanyIdentity } from "@/lib/settings";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_CONFIG, resolveAbsoluteUrl } from "@/lib/siteConfig";
import { TITLE_TEMPLATE_SUFFIX } from "@/lib/seo/metadata";
import PageTransitionLoader from "@/components/layout/PageTransitionLoader";
import FloatingWhatsApp from "@/components/common/FloatingWhatsApp";

function getSupabaseOrigin(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return "https://rdcrjdlvekrgipemyyhw.supabase.co";
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompanyIdentity();
  const favicon = resolveAbsoluteUrl(company.favicon_url, "/logo-jm.webp");
  const siteName = company.nama_perusahaan || SITE_CONFIG.name;
  const siteUrl = SITE_CONFIG.url;
  const ogImageUrl = resolveAbsoluteUrl("/asisten-rumah-tangga.webp");

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${siteName} — Penyalur PRT Resmi & Terpercaya`,
      template: `%s${TITLE_TEMPLATE_SUFFIX}`,
    },
    description: company.deskripsi,
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      siteName,
      url: siteUrl,
      locale: "id_ID",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${siteName} — Penyalur Pekerja Rumah Tangga Resmi`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteName} — Penyalur PRT Resmi & Terpercaya`,
      description: company.deskripsi,
      images: [ogImageUrl],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const company = await getCompanyIdentity();
  const favicon = resolveAbsoluteUrl(company.favicon_url, "/logo-jm.webp");
  const supabaseOrigin = getSupabaseOrigin();

  return (
    <html lang="id" className={`${ebGaramond.variable} ${geist.variable}`}>
      <head>
        {supabaseOrigin && <link rel="preconnect" href={supabaseOrigin} crossOrigin="" />}
        <link rel="icon" href={favicon} />
        <link rel="shortcut icon" href={favicon} />
        <link rel="apple-touch-icon" href={favicon} />
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLMs.txt" />
        <link rel="help" type="text/markdown" href="/llms-full.txt" title="LLMs Full Documentation" />
      </head>
      <body className="min-h-screen flex flex-col bg-brand-offwhite text-brand-charcoal antialiased selection:bg-brand-sage-tint selection:text-brand-pine overflow-x-hidden w-full max-w-[100vw]">
        <Suspense fallback={null}>
          <PageTransitionLoader />
        </Suspense>
        {children}
        <FloatingWhatsApp
          whatsappNumber={company?.nomor_whatsapp}
          companyName={company?.nama_perusahaan}
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
