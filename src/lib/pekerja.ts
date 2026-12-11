import { cache } from "react";
import { unstable_cache } from "next/cache";
import slugify from "slugify";
import { createPublicClient } from "@/lib/supabase/server";

export interface PekerjaRecord {
  id: number;
  nama: string;
  slug: string;
  kategori: string;
  status: string;
  pengalaman: number;
  gaji?: number;
  fotoUrl?: string;
  foto_url?: string;
  lokasi?: string;
  deskripsi?: string;
  keterampilan?: string;
  umur?: number;
  suku?: string;
  kekurangan?: string;
  bisa_bawa_motor?: boolean;
  takut_anjing?: boolean;
  status_perkawinan?: string;
  keahlian_khusus?: string;
  agama?: string;
  bahasa_asing?: string[];
  bisa_masak_babi?: boolean;
  masakan_khusus?: string;
  pendidikan_terakhir?: string;
  tinggi_badan?: number;
  berat_badan?: number;
  created_at?: string;
}

function parseBahasaAsing(raw: unknown): string[] | undefined {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback ke pemisah koma
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return undefined;
}

function normalizePekerjaRow(row: Record<string, unknown>): PekerjaRecord {
  return {
    ...(row as unknown as PekerjaRecord),
    pengalaman: Number(row.pengalaman) || 0,
    bahasa_asing: parseBahasaAsing(row.bahasa_asing),
  };
}

const getCachedAllPekerja = unstable_cache(
  async (): Promise<PekerjaRecord[]> => {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("pekerja")
        .select("*")
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return data.map((row) => normalizePekerjaRow(row as Record<string, unknown>));
    } catch {
      return [];
    }
  },
  ["pekerja-list-v1"],
  { revalidate: 3600, tags: ["pekerja"] }
);

export const getAllPekerja = cache(async (): Promise<PekerjaRecord[]> => {
  return getCachedAllPekerja();
});

const getCachedPekerjaBySlug = unstable_cache(
  async (slug: string): Promise<PekerjaRecord | null> => {
    try {
      const supabase = createPublicClient();
      const { data, error } = await supabase
        .from("pekerja")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error || !data) return null;
      return normalizePekerjaRow(data as Record<string, unknown>);
    } catch {
      return null;
    }
  },
  ["pekerja-by-slug-v1"],
  { revalidate: 3600, tags: ["pekerja"] }
);

export const getPekerjaBySlug = cache(async (slug: string): Promise<PekerjaRecord | null> => {
  return getCachedPekerjaBySlug(slug);
});

export function toKategoriSlug(kategori?: string | null): string {
  return slugify(kategori || "art", { lower: true, strict: true }) || "art";
}

export async function getPekerjaStaticParams(): Promise<Array<{ kategori: string; slug: string }>> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("pekerja").select("slug, kategori");
    if (error || !data) return [];

    return data
      .filter((w) => w.slug)
      .map((w) => ({
        kategori: toKategoriSlug(w.kategori),
        slug: w.slug,
      }));
  } catch {
    return [];
  }
}
