import type { Metadata } from "next";
import { getPageSetting, getCompanyIdentity } from "@/lib/settings";
import { buildPageTitle, buildMetaDescription, parseKeywords, resolveRenderedTitle } from "@/lib/seo/metadata";
import { SITE_CONFIG, resolveAbsoluteUrl } from "@/lib/siteConfig";
import HomeClient from "./HomeClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  generateWebSiteSchema,
  generateOrganizationSchema,
  generateEmploymentAgencySchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
} from "@/lib/seo/schemaGenerator";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [setting, company] = await Promise.all([
    getPageSetting("page_home"),
    getCompanyIdentity(),
  ]);

  const rawTitle = setting.meta_title || `${SITE_CONFIG.name} — Penyalur PRT & Baby Sitter Resmi`;
  const title = buildPageTitle(rawTitle, { absolute: true });
  const ogTitle = resolveRenderedTitle(rawTitle, { includeSuffix: false });
  const description = buildMetaDescription(setting.meta_description, company.deskripsi);
  const ogImage = resolveAbsoluteUrl(setting.og_image || setting.hero_image, "/asisten-rumah-tangga.webp");

  return {
    title,
    description,
    keywords: parseKeywords(setting.keywords),
    alternates: {
      canonical: SITE_CONFIG.url,
    },
    openGraph: {
      title: ogTitle,
      description,
      url: SITE_CONFIG.url,
      siteName: company.nama_perusahaan || SITE_CONFIG.name,
      locale: "id_ID",
      images: [
        {
          url: ogImage,
          alt: setting.hero_image_alt || ogTitle,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function HomePage() {
  const [pageSetting, company] = await Promise.all([
    getPageSetting("page_home"),
    getCompanyIdentity(),
  ]);

  const websiteSchema = generateWebSiteSchema();
  const organizationSchema = generateOrganizationSchema();
  const agencySchema = generateEmploymentAgencySchema();
  const breadcrumbSchema = generateBreadcrumbSchema([{ name: "Beranda", url: "/" }]);
  const faqSchema = generateFAQSchema(pageSetting.faqs || []);

  return (
    <>
      <JsonLd schema={[websiteSchema, organizationSchema, agencySchema, breadcrumbSchema]} />
      {faqSchema && <JsonLd schema={faqSchema} />}
      <HomeClient pageSetting={pageSetting} company={company} />
    </>
  );
}
