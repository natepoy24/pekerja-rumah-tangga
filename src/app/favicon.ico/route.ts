import { NextResponse } from "next/server";
import { getCompanyIdentity } from "@/lib/settings";
import { resolveAbsoluteUrl } from "@/lib/siteConfig";

export const revalidate = 86400;

export async function GET() {
  try {
    const company = await getCompanyIdentity();
    const targetUrl = resolveAbsoluteUrl(company.favicon_url, "/logo-jm.webp");

    return NextResponse.redirect(new URL(targetUrl), {
      status: 308,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
      },
    });
  } catch {
    return NextResponse.redirect(new URL(resolveAbsoluteUrl("/logo-jm.webp")), 308);
  }
}
