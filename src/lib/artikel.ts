import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";

export interface ArtikelRecord {
  id: number;
  judul: string;
  slug: string;
  konten: string | object;
  gambar_url?: string;
  alt_gambar?: string;
  kategori: boolean;
  views?: number;
  tags?: string;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
  meta_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  secondary_keyword?: string;
}

const getCachedPublishedArtikelList = unstable_cache(
  async (): Promise<ArtikelRecord[]> => {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("artikel")
        .select("*")
        .eq("kategori", true)
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data as ArtikelRecord[];
    } catch {
      return [];
    }
  },
  ["artikel-list-v1"],
  { revalidate: 3600, tags: ["artikel"] }
);

export const getPublishedArtikelList = cache(async (): Promise<ArtikelRecord[]> => {
  return getCachedPublishedArtikelList();
});

const getCachedArtikelBySlug = unstable_cache(
  async (slug: string): Promise<ArtikelRecord | null> => {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("artikel")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error || !data) return null;
      return data as ArtikelRecord;
    } catch {
      return null;
    }
  },
  ["artikel-by-slug-v1"],
  { revalidate: 3600, tags: ["artikel"] }
);

export const getArtikelBySlug = cache(async (slug: string): Promise<ArtikelRecord | null> => {
  return getCachedArtikelBySlug(slug);
});

export async function getPublishedArtikelSlugs(): Promise<string[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("artikel")
      .select("slug")
      .eq("kategori", true);

    if (error || !data) return [];
    return data.map((row) => row.slug).filter(Boolean);
  } catch {
    return [];
  }
}
