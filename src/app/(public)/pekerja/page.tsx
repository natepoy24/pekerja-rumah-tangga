import type { Metadata } from "next";
import PekerjaCatalogClient from "./PekerjaCatalogClient";
import { getPageSetting, getCompanyIdentity } from "@/lib/settings";
import { getAllPekerja } from "@/lib/pekerja";
import dynamic from "next/dynamic";
import JsonLd from "@/components/seo/JsonLd";
import { generateCollectionPageSchema, generateBreadcrumbSchema } from "@/lib/seo/schemaGenerator";
import { SITE_CONFIG, resolveAbsoluteUrl } from "@/lib/siteConfig";
import { buildPageTitle, buildMetaDescription, parseKeywords, resolveRenderedTitle } from "@/lib/seo/metadata";

const FaqSection = dynamic(() => import("@/components/common/FaqSection"), {
  loading: () => <div className="h-64 animate-pulse bg-surface-container rounded-2xl" />,
});

export const revalidate = 3600;

const KATEGORI_LABEL_MAP: Record<string, string> = {
  "asisten-rumah-tangga": "Asisten Rumah Tangga (ART)",
  art: "Asisten Rumah Tangga (ART)",
  "baby-sitter": "Baby Sitter & Pengasuh Anak",
  "perawat-lansia": "Perawat & Pendamping Lansia",
};

function resolveCategoryDisplay(rawKat?: string): string | null {
  if (!rawKat) return null;
  const slug = rawKat.toLowerCase().trim().replace(/\s+/g, "-");
  return KATEGORI_LABEL_MAP[slug] || rawKat;
}

export async function generateMetadata(props: {
  searchParams: Promise<{ kategori?: string; q?: string }>;
}): Promise<Metadata> {
  const { kategori, q } = await props.searchParams;
  const [setting, company] = await Promise.all([
    getPageSetting("page_pekerja"),
    getCompanyIdentity(),
  ]);

  const activeCategory = resolveCategoryDisplay(kategori);
  const rawTitle = activeCategory
    ? `Katalog ${activeCategory} Siap Kerja`
    : setting.meta_title || "Katalog Pekerja Rumah Tangga Terverifikasi";
  const title = buildPageTitle(rawTitle);
  const ogTitle = resolveRenderedTitle(rawTitle);
  const description = buildMetaDescription(
    activeCategory
      ? `Daftar kandidat ${activeCategory} resmi berizin Disnaker. Telah lulus verifikasi KTP, cek kesehatan medis, dan siap wawancara.`
      : setting.meta_description,
    "Penyalur resmi berizin Disnaker. Seluruh kandidat terverifikasi KTP, latar belakang bersih, serta lolos cek kesehatan berkala."
  );
  const ogImage = resolveAbsoluteUrl(setting.og_image, "/asisten-rumah-tangga.webp");
  const canonicalUrl = `${SITE_CONFIG.url}/pekerja`;
  const hasQueryFilter = Boolean(kategori || q);

  return {
    title,
    description,
    keywords: parseKeywords(setting.keywords),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: hasQueryFilter ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalUrl,
      siteName: company.nama_perusahaan || SITE_CONFIG.name,
      locale: "id_ID",
      type: "website",
      images: [{ url: ogImage, alt: ogTitle }],
    },
  };
}

export default async function PekerjaPublicPage(props: {
  searchParams: Promise<{ kategori?: string; q?: string }>;
}) {
  const { kategori, q } = await props.searchParams;
  const [pageSetting, company, workers] = await Promise.all([
    getPageSetting("page_pekerja"),
    getCompanyIdentity(),
    getAllPekerja(),
  ]);

  const activeCategory = resolveCategoryDisplay(kategori);
  const heroHeading = activeCategory
    ? `Kandidat ${activeCategory} Terverifikasi`
    : pageSetting.hero_title || "Temukan Asisten Rumah Tangga & Perawat Profesional";

  const collectionSchema = generateCollectionPageSchema(
    "Katalog Pekerja Rumah Tangga Terverifikasi",
    "Penyalur resmi berizin Disnaker. Seluruh kandidat telah terverifikasi KTP, latar belakang, serta cek kesehatan berkala.",
    "/pekerja"
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: "/" },
    { name: "Pekerja", url: "/pekerja" },
  ]);

  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans pb-20 pt-28">
      <JsonLd schema={[collectionSchema, breadcrumbSchema]} />
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Hero */}
        <div className="text-[#14201D] text-center max-w-3xl mx-auto space-y-4 pt-4 animate-hero-in">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3E7B28] bg-[#EBF4E7] px-4 py-1.5 rounded-full border border-[#D5E8D0] inline-block">
            Katalog Pekerja Terverifikasi
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#14201D] leading-tight">
            {heroHeading}
          </h1>
          <p className="text-on-surface-variant text-base sm:text-lg leading-relaxed">
            {pageSetting.hero_subtitle || "Penyalur resmi berizin Disnaker. Seluruh kandidat telah terverifikasi KTP, latar belakang, serta cek kesehatan berkala."}
          </p>
        </div>

        {/* Client Interactive Filter & Grid */}
        <PekerjaCatalogClient initialWorkers={workers} initialCategory={kategori || "Semua"} initialSearch={q || ""} />

        {/* FAQ Section (CMS Driven) */}
        <FaqSection items={pageSetting?.faqs} whatsappNumber={company.nomor_whatsapp} companyName={company.nama_perusahaan} />
      </div>
    </div>
  );
}
