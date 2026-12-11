import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { normalizeWhatsAppNumber } from "@/lib/siteConfig";
import {
  CompanyIdentity,
  PageSetting,
  DEFAULT_COMPANY_IDENTITY,
  DEFAULT_PAGE_SETTINGS,
  normalizeImagePath,
} from "./settings-data";

export * from "./settings-data";

const getCachedCompanyIdentity = unstable_cache(
  async (): Promise<CompanyIdentity> => {
    try {
      const supabase = createPublicClient();
      const { data } = await supabase
        .from("site_settings")
        .select("data")
        .eq("id", "company_identity")
        .single();

      if (data && data.data) {
        const normalized = { ...data.data };
        if (normalized.logo_url) normalized.logo_url = normalizeImagePath(normalized.logo_url);
        if (normalized.favicon_url) normalized.favicon_url = normalizeImagePath(normalized.favicon_url);
        const merged = { ...DEFAULT_COMPANY_IDENTITY, ...normalized };
        merged.nomor_whatsapp = normalizeWhatsAppNumber(merged.nomor_whatsapp);
        return merged;
      }
    } catch {
      // Graceful fallback to default
    }
    return DEFAULT_COMPANY_IDENTITY;
  },
  ["company-identity-v1"],
  { revalidate: 3600, tags: ["site-settings"] }
);

export const getCompanyIdentity = cache(async (): Promise<CompanyIdentity> => {
  return getCachedCompanyIdentity();
});

const getCachedPageSetting = unstable_cache(
  async (pageKey: string): Promise<PageSetting> => {
    const fallback = DEFAULT_PAGE_SETTINGS[pageKey] || DEFAULT_PAGE_SETTINGS.page_home;
    try {
      const supabase = createPublicClient();
      const { data } = await supabase
        .from("site_settings")
        .select("data")
        .eq("id", pageKey)
        .single();

      if (data && data.data) {
        const normalized = { ...data.data };
        if (normalized.hero_image) normalized.hero_image = normalizeImagePath(normalized.hero_image);
        if (normalized.og_image) normalized.og_image = normalizeImagePath(normalized.og_image);
        if (normalized.service_art_image) normalized.service_art_image = normalizeImagePath(normalized.service_art_image);
        if (normalized.service_babysitter_image) {
          normalized.service_babysitter_image = normalizeImagePath(normalized.service_babysitter_image);
        }
        if (normalized.service_perawat_image) {
          normalized.service_perawat_image = normalizeImagePath(normalized.service_perawat_image);
        }
        return { ...fallback, ...normalized };
      }
    } catch {
      // Graceful fallback to default
    }
    return fallback;
  },
  ["page-setting-v1"],
  { revalidate: 3600, tags: ["site-settings"] }
);

export const getPageSetting = cache(async (pageKey: string): Promise<PageSetting> => {
  return getCachedPageSetting(pageKey);
});

export async function getAllSettingsFromDb(): Promise<Record<string, any>> {
  const result: Record<string, any> = {
    company_identity: { ...DEFAULT_COMPANY_IDENTITY },
    ...DEFAULT_PAGE_SETTINGS,
  };

  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from("site_settings").select("id, data");
    if (data && Array.isArray(data)) {
      for (const item of data) {
        if (item.id && item.data) {
          result[item.id] = { ...result[item.id], ...item.data };
        }
      }
    }
  } catch (err) {
    console.warn("Could not fetch site_settings table (using defaults):", err);
  }

  return result;
}
