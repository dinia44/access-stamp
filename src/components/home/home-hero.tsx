import Image from "next/image";
import { AccessStampSearchBox } from "@/components/home/access-stamp-search-box";
import { PlatformHeroGraphic } from "@/components/home/platform-hero-graphic";
import { CLOUDINARY_MEDIA } from "@/lib/cloudinary-media";
import { heroBackdropImageUrl } from "@/lib/cloudinary-url";

const HERO_BACKDROP_SRC = heroBackdropImageUrl(CLOUDINARY_MEDIA.homepageHeroBackdrop);

export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-[#f1f7f3] pb-16 pt-8 text-[#092e28] sm:pb-20 sm:pt-10 lg:pb-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <Image
          src={HERO_BACKDROP_SRC}
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 72vw"
          className="object-cover object-right-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f1f7f3] from-25% via-[#f1f7f3]/75 via-45% to-transparent to-80% sm:from-30% lg:from-20% lg:via-[#f1f7f3]/55 lg:via-40%" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:gap-8 xl:gap-10">
          <div className="relative z-20 min-w-0">
            <h1 className="max-w-2xl font-[family-name:var(--font-heading)] text-[clamp(2.25rem,5vw,3.75rem)] font-normal leading-[1.04] tracking-[-0.03em] text-[#092e28]">
              Find accessible places with confidence.
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8 text-[#092e28] sm:text-xl">
              Search access-checked venues, ask our AI assistant, and plan visits with practical disability guidance
              built from lived experience.
            </p>

            <div className="mt-8 lg:mt-10">
              <AccessStampSearchBox integrated />
            </div>
          </div>

          <div className="relative z-10 min-w-0 lg:pt-2">
            <PlatformHeroGraphic />
          </div>
        </div>
      </div>
    </section>
  );
}
