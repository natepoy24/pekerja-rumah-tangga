import { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { getJobs } from "@/lib/jobs";
import { getPublishedArtikelList } from "@/lib/artikel";
import { getAllPekerja, toKategoriSlug } from "@/lib/pekerja";

export const revalidate = 3600;

function isSafeSlug(slug?: string | null): slug is string {
  return Boolean(slug && !/\s/.test(slug));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/layanan`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/layanan/art`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/layanan/baby-sitter`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/layanan/perawat-lansia`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/lowongan-kerja`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/pekerja`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/artikel`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/tentang-kami`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/kontak`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/kebijakan-privasi`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/syarat-ketentuan`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const [jobs, articles, workers] = await Promise.all([
    getJobs().catch(() => []),
    getPublishedArtikelList().catch(() => []),
    getAllPekerja().catch(() => []),
  ]);

  const jobRoutes: MetadataRoute.Sitemap = jobs
    .filter((job) => isSafeSlug(job.slug))
    .map((job) => ({
      url: `${baseUrl}/lowongan-kerja/${encodeURIComponent(job.slug)}`,
      lastModified: job.created_at ? new Date(job.created_at) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const articleRoutes: MetadataRoute.Sitemap = articles
    .filter((art) => isSafeSlug(art.slug))
    .map((art) => ({
      url: `${baseUrl}/artikel/${encodeURIComponent(art.slug)}`,
      lastModified: art.published_at || art.created_at ? new Date(art.published_at || art.created_at!) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  const workerRoutes: MetadataRoute.Sitemap = workers
    .filter((w) => isSafeSlug(w.slug))
    .map((w) => ({
      url: `${baseUrl}/pekerja/${encodeURIComponent(toKategoriSlug(w.kategori))}/${encodeURIComponent(w.slug)}`,
      lastModified: w.created_at ? new Date(w.created_at) : now,
      changeFrequency: "daily",
      priority: 0.8,
    }));

  return [...staticRoutes, ...jobRoutes, ...workerRoutes, ...articleRoutes];
}
