import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ArticleRenderer from "@/components/ArtikelApp/ArticleRenderer";
import JsonLd from "@/components/seo/JsonLd";
import { generateArticleSchema, generateBreadcrumbSchema } from "@/lib/seo/schemaGenerator";
import { SITE_CONFIG, FALLBACK_ARTICLE_IMAGE, resolveAbsoluteUrl } from "@/lib/siteConfig";
import { getArtikelBySlug, getPublishedArtikelSlugs } from "@/lib/artikel";
import { buildPageTitle, buildMetaDescription, parseKeywords, resolveRenderedTitle } from "@/lib/seo/metadata";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getPublishedArtikelSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArtikelBySlug(slug);

  if (!article) {
    return {
      title: buildPageTitle("Artikel Tidak Ditemukan"),
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = SITE_CONFIG.url;
  const canonicalUrl = `${siteUrl}/artikel/${article.slug}`;

  const rawTitle = article.meta_title || article.judul;
  const title = buildPageTitle(rawTitle);
  const ogTitle = resolveRenderedTitle(rawTitle);
  const description = buildMetaDescription(
    article.meta_description,
    `Panduan ${article.judul} resmi dari ${SITE_CONFIG.name}, penyalur PRT, Baby Sitter, dan Perawat Lansia berizin Disnaker.`
  );

  const imageUrl = resolveAbsoluteUrl(article.gambar_url, FALLBACK_ARTICLE_IMAGE);
  const imageAlt = article.alt_gambar || article.judul;

  const keywords = [
    ...parseKeywords(article.focus_keyword) || [],
    ...parseKeywords(article.secondary_keyword) || [],
    ...parseKeywords(article.tags) || [],
  ];

  const publishedRaw = article.created_at || article.published_at;
  const modifiedRaw = article.published_at || article.created_at;
  const safeModified =
    publishedRaw && modifiedRaw && Date.parse(modifiedRaw) < Date.parse(publishedRaw)
      ? publishedRaw
      : modifiedRaw;

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: article.kategori ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: "id_ID",
      type: "article",
      publishedTime: publishedRaw,
      modifiedTime: safeModified,
      authors: [SITE_CONFIG.name],
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArtikelDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const article = await getArtikelBySlug(slug);

  if (!article || !article.kategori) {
    notFound();
  }

  const articleSchema = generateArticleSchema(article);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Beranda", url: "/" },
    { name: "Artikel", url: "/artikel" },
    { name: article.judul, url: `/artikel/${article.slug}` },
  ]);

  return (
    <div className="min-h-screen bg-[#FAFAF7] font-sans pb-20 pt-28">
      <JsonLd schema={[articleSchema, breadcrumbSchema]} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-6">
        <Link
          href="/artikel"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B4F42] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Artikel</span>
        </Link>
      </div>

      <ArticleRenderer article={article} />
    </div>
  );
}
