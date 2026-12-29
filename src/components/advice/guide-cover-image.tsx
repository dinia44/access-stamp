"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Advice card / hero imagery. Local `.svg` covers use `unoptimized`.
 * Remove failed decorative frames so the guide title is always readable.
 */
export function GuideCoverImage({
  src,
  alt,
  className,
  sizes,
  priority,
  decorative = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  /** When true, image is decorative (empty alt) even if a string was passed. */
  decorative?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const unoptimized = src.endsWith(".svg");
  const resolvedAlt = decorative ? "" : alt;

  if (failed) return <span hidden data-guide-cover-missing />;

  return (
    <Image
      src={src}
      alt={resolvedAlt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      onError={() => setFailed(true)}
    />
  );
}
