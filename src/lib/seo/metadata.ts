import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const TITLE_TEMPLATE_SUFFIX = ` | ${SITE_CONFIG.shortName}`;
const MAX_TITLE_CHARS = 60;
const MAX_TEMPLATED_BASE_CHARS = MAX_TITLE_CHARS - TITLE_TEMPLATE_SUFFIX.length;

function truncateAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen).trim();
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.6)) {
    return slice.slice(0, lastSpace).trim();
  }
  return slice;
}

/**
 * Strip trailing brand suffixes (`| PT Jasa Mandiri Agency`, `| PT Jasa Mandiri`, `| Jasa Mandiri`)
 * so root layout `title.template` never duplicates branding.
 */
export function stripBrandSuffix(rawTitle: string): string {
  return rawTitle
    .replace(/\s*[\|\-–—]\s*(?:PT\s+)?Jasa\s+Mandiri(?:\s+Agency)?\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Build a Metadata `title` that never exceeds 60 characters and never duplicates the brand suffix.
 * When `clean.length <= 45`, returns a string for root layout `title.template` (`%s | Jasa Mandiri`).
 * When longer (or `options.absolute` is true), returns `{ absolute }` capped at 60 characters.
 */
export function buildPageTitle(
  rawTitle: string,
  options?: { absolute?: boolean }
): Metadata["title"] {
  if (options?.absolute) {
    return {
      absolute: truncateAtWordBoundary(rawTitle, MAX_TITLE_CHARS),
    };
  }

  const stripped = stripBrandSuffix(rawTitle);
  const base = stripped || SITE_CONFIG.name;

  if (base.length <= MAX_TEMPLATED_BASE_CHARS) {
    return base;
  }

  return {
    absolute: truncateAtWordBoundary(base, MAX_TITLE_CHARS),
  };
}

/**
 * Return plain-text resolved title string (useful for `openGraph.title` & `twitter.title`).
 */
export function resolveRenderedTitle(
  rawTitle: string,
  options?: { includeSuffix?: boolean }
): string {
  const includeSuffix = options?.includeSuffix ?? true;
  const stripped = stripBrandSuffix(rawTitle);
  if (!includeSuffix) {
    return truncateAtWordBoundary(rawTitle, MAX_TITLE_CHARS);
  }
  if (stripped.length <= MAX_TEMPLATED_BASE_CHARS) {
    return `${stripped}${TITLE_TEMPLATE_SUFFIX}`;
  }
  return truncateAtWordBoundary(stripped, MAX_TITLE_CHARS);
}

/**
 * Sanitize and cap meta description length at 158 characters on word boundaries.
 */
export function buildMetaDescription(
  rawDesc?: string | null,
  fallbackDesc?: string,
  maxLen: number = 158
): string {
  const source = (rawDesc || fallbackDesc || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!source) return "";
  if (source.length <= maxLen) return source;
  const trimmed = truncateAtWordBoundary(source, maxLen - 1);
  return `${trimmed.replace(/[.,;:!?-]+$/, "")}.`;
}

export function parseKeywords(raw?: string | string[] | null): string[] | undefined {
  if (!raw) return undefined;
  if (Array.isArray(raw)) {
    const cleaned = raw.map((k) => k.trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : undefined;
  }
  const list = raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  return list.length > 0 ? list : undefined;
}
