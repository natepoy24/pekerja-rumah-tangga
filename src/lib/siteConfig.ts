const FALLBACK_SITE_URL = "https://www.pekerjarumahtangga.com";

function resolveCanonicalOrigin(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    return envUrl && !envUrl.includes("localhost") ? envUrl : FALLBACK_SITE_URL;
  }
  return envUrl || FALLBACK_SITE_URL;
}

const CANONICAL_SITE_URL = resolveCanonicalOrigin();
const CANONICAL_DOMAIN = (() => {
  try {
    return new URL(CANONICAL_SITE_URL).host;
  } catch {
    return "www.pekerjarumahtangga.com";
  }
})();

export const FALLBACK_ARTICLE_IMAGE = "/asisten-rumah-tangga.webp";
export const FALLBACK_WORKER_IMAGE = "/logo-jm.webp";

/**
 * Normalize Indonesian phone numbers to WhatsApp `628...` format without leading `+` or `0`.
 */
export function normalizeWhatsAppNumber(phone?: string | null): string {
  const raw = (phone || "").replace(/\D/g, "");
  if (!raw) return "6285111399962";
  if (raw.startsWith("0")) return `62${raw.slice(1)}`;
  if (raw.startsWith("620")) return `62${raw.slice(3)}`;
  if (!raw.startsWith("62")) return `62${raw}`;
  return raw;
}

/**
 * Safely resolve relative paths or already-absolute HTTP(S) URLs against canonical site origin.
 */
export function resolveAbsoluteUrl(
  pathOrUrl?: string | null,
  fallbackPath: string = "/logo-jm.webp"
): string {
  const target = (pathOrUrl || "").trim() || fallbackPath;
  if (/^https?:\/\//i.test(target)) {
    return target;
  }
  return `${CANONICAL_SITE_URL}${target.startsWith("/") ? "" : "/"}${target}`;
}

export const SITE_CONFIG = {
  name: "PT Jasa Mandiri Agency",
  legalName: "PT Jasa Mandiri Agency",
  shortName: "Jasa Mandiri",
  url: CANONICAL_SITE_URL,
  domain: CANONICAL_DOMAIN,
  logo: `${CANONICAL_SITE_URL}/logo-jm.webp`,
  image: `${CANONICAL_SITE_URL}/logo-jm.webp`,
  telephone: "+6285111399962",
  whatsappPrimary: normalizeWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285111399962"),
  whatsappSecondary: "628119119996",
  email: "info@pekerjarumahtangga.com",
  foundingDate: "2010",
  legalStatus: "Perusahaan Penempatan Pekerja Rumah Tangga (P3RT) & LPK Resmi Disnaker Kemnaker RI",
  priceRange: "Rp 2.000.000 - Rp 6.500.000",
  googleMapsUrl: "https://maps.app.goo.gl/z5f5F93TwLPZJA7n7",
  address: {
    streetAddress: "Jl. Gunung Balong III No.78, RT.11/RW.4",
    addressLocality: "Lebak Bulus, Cilandak, Jakarta Selatan",
    addressRegion: "DKI Jakarta",
    postalCode: "12440",
    addressCountry: "ID",
  },
  geo: {
    latitude: -6.3047534,
    longitude: 106.7884377,
  },
  openingHours: "Mo-Su 08:00-21:00",
  openingHoursFormatted: "Senin - Minggu: 08:00 - 21:00 WIB",
  social: [
    "https://penyalurkerja.com",
    "https://www.instagram.com/cvjasamandiri",
    "https://www.facebook.com/jasa.mandiri.penyalurkerja/",
    "https://www.tiktok.com/@baby.sitterku",
    "https://maps.app.goo.gl/z5f5F93TwLPZJA7n7",
    "https://share.google/SNQ9FyR6mSwDb2cYr",
  ],
};
