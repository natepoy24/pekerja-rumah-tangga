"use client";

import { useEffect, useState } from "react";
import { incrementViews } from "@/app/actions";
import ImageZoomModal from "@/components/ui/ImageZoomModal";

export function ArticleViewTracker({ slug, enabled = true }: { slug: string; enabled?: boolean }) {
  useEffect(() => {
    if (!enabled || !slug) return;
    incrementViews(slug).catch(() => {
      // Non-fatal: view tracking must never disrupt reading UX
    });
  }, [slug, enabled]);

  return null;
}

export function ArticleMediaShell({
  fallbackTitle,
  children,
}: {
  fallbackTitle: string;
  children: React.ReactNode;
}) {
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const img = target.closest("[data-zoom-cover]")?.querySelector("img") || (target.tagName === "IMG" ? (target as HTMLImageElement) : null);
    if (img instanceof HTMLImageElement && img.src) {
      setZoomImage({
        src: img.currentSrc || img.src,
        alt: img.alt || fallbackTitle,
      });
    }
  };

  return (
    <>
      <div onClick={handleClick}>{children}</div>
      <ImageZoomModal
        src={zoomImage?.src || null}
        alt={zoomImage?.alt}
        onClose={() => setZoomImage(null)}
      />
    </>
  );
}
