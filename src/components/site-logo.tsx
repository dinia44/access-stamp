import Image from "next/image";
import { SITE_LOGO_HEIGHT, SITE_LOGO_REVERSE_SRC, SITE_LOGO_SRC, SITE_LOGO_WIDTH } from "@/lib/site";

function isRemoteUrl(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}

type SiteLogoProps = {
  reversed?: boolean;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
};

export function SiteLogo({
  className,
  priority,
  reversed = false,
  width = SITE_LOGO_WIDTH,
  height = SITE_LOGO_HEIGHT,
}: SiteLogoProps) {
  const src = reversed ? SITE_LOGO_REVERSE_SRC : SITE_LOGO_SRC;
  if (isRemoteUrl(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt="Access Stamp"
        width={width}
        height={height}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt="Access Stamp"
      width={width}
      height={height}
      priority={priority}
      className={className}
    />
  );
}
