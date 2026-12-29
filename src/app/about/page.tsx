import Link from "next/link";
import Image from "next/image";
import { AboutJsonLd } from "@/components/about/about-jsonld";
import { staticPageMetadata } from "@/lib/seo/static-pages";
export const metadata = staticPageMetadata("about");
export default function AboutPage() {
  return (
    <div className="field-wrap about-story">
      <AboutJsonLd />
      <header className="index-head">
        <p className="field-label">
          About Access Stamp &nbsp; / &nbsp; East Sussex
        </p>
        <h1>What happens after the front door?</h1>
      </header>
      <div className="founder-spread">
        <figure>
          <Image
            src="/field/coffee.png"
            alt="A tape measure, notebook and coffee laid out on a table"
            width={960}
            height={720}
            sizes="(min-width:850px) 44vw, 95vw"
          />
          <figcaption>Illustration of a visit being planned.</figcaption>
        </figure>
        <section id="founder">
          <p className="field-label">Founder &nbsp; / &nbsp; Allister Diniz</p>
          <h2>A ramp symbol leaves a lot unanswered.</h2>
          <p>
            Allister is a wheelchair user. He started Access Stamp to make it
            easier to check the whole route before leaving home.
          </p>
          <p>
            A café may have a wide entrance. What if the route to the table
            turns sharply, or there’s only room to transfer on one side of the
            toilet?
          </p>
          <p>
            We want you to see the opening widths, the space on each side and
            the parts nobody has checked yet. You decide what works for you.
          </p>
          <Link href="/methodology">How we record those details →</Link>
        </section>
      </div>
      <section className="pilot-note">
        <p className="field-label">First stop &nbsp; / &nbsp; Uckfield</p>
        <h2>Where should we start?</h2>
        <p>
          We’re preparing our first checks. Every venue currently shown is an
          example.
        </p>
        <Link href="/submit-venue">Suggest a local place →</Link>
      </section>
      <nav
        aria-label="Learn more"
        className="flex flex-wrap gap-5 py-6 underline"
      >
        <Link href="/accessibility">Accessibility</Link>
        <Link href="/for-venues">Venue reviews</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </div>
  );
}
