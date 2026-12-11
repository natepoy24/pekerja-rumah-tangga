import Image from "next/image";
import { Calendar, Eye, Tag, ZoomIn } from "lucide-react";
import { FALLBACK_ARTICLE_IMAGE } from "@/lib/siteConfig";
import { normalizeImagePath } from "@/lib/settings-data";
import LexicalStaticRenderer from "./LexicalStaticRenderer";
import { ArticleMediaShell, ArticleViewTracker } from "./ArticleInteractive";

interface Artikel {
  id: string | number;
  judul: string;
  konten: string | object;
  gambar_url?: string;
  alt_gambar?: string;
  slug: string;
  published_at?: string;
  created_at?: string;
  views?: number;
  tags?: string;
}

export default function ArticleRenderer({
  article,
  isPreview = false,
}: {
  article: Artikel;
  isPreview?: boolean;
}) {
  const tagsArray = article.tags
    ? article.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
    : [];

  const coverSrc = normalizeImagePath(article.gambar_url) || FALLBACK_ARTICLE_IMAGE;
  const coverAlt = article.alt_gambar || `Cover ${article.judul}`;

  return (
    <div className="bg-transparent pb-16 font-sans">
      <ArticleViewTracker slug={article.slug} enabled={!isPreview} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <ArticleMediaShell fallbackTitle={article.judul}>
          <article className="bg-white p-6 md:p-12 rounded-3xl border border-[#D5E8D0] shadow-sm">
            <header className="mb-8 text-center">
              {tagsArray.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  {tagsArray.map((tag: string) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1 bg-[#EBF4E7] text-[#3E7B28] text-xs font-semibold rounded-full border border-[#D5E8D0] uppercase tracking-wider flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3 text-[#3E7B28]" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#14201D] leading-tight mb-6">
                {article.judul}
              </h1>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-sans">
                <span className="inline-flex items-center gap-1.5 bg-surface-container-low border border-outline-variant/30 text-on-surface-variant px-4 py-2 rounded-full font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#0B4F42]" />
                  {new Date(article.published_at || article.created_at || new Date()).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>

                <span className="inline-flex items-center gap-1.5 bg-[#EBF4E7] border border-[#D5E8D0] text-[#3E7B28] px-4 py-2 rounded-full font-semibold">
                  <Eye className="w-3.5 h-3.5 text-[#3E7B28]" />
                  {article.views || 0} Kali Dibaca
                </span>
              </div>
            </header>

            <div
              data-zoom-cover="true"
              className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-10 bg-surface-container-low border border-outline-variant/20 shadow-sm cursor-pointer group"
              title="Klik untuk Zoom Cover"
            >
              <Image
                src={coverSrc}
                alt={coverAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 800px"
                quality={60}
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                priority
                fetchPriority="high"
                loading="eager"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="px-4 py-2 rounded-xl bg-black/60 text-white text-xs font-bold shadow-lg flex items-center gap-2 backdrop-blur-sm">
                  <ZoomIn className="w-4 h-4 text-emerald-400" />
                  <span>Klik untuk Zoom Gambar</span>
                </span>
              </div>
            </div>

            <div className="prose prose-[#0B4F42] max-w-none font-sans text-on-surface leading-relaxed">
              <LexicalStaticRenderer content={article.konten} />
            </div>
          </article>
        </ArticleMediaShell>
      </div>
    </div>
  );
}
