import Image from "next/image";
import Link from "next/link";
import { SetChatContext } from "@/components/chat/set-context";
import { VenueQuestionBuilder } from "@/components/venue-question-builder";
import { getVenueBySlug } from "@/data/venues";

const tools = [
  ["Plan my next steps", "/ai-toolkit/access-needs-profiler"],
  ["Ask about noise and lighting", "/ai-toolkit/venue-questions?topic=quiet"],
  ["Browse guides", "/advice"],
  ["Save a help card", "/help-cards"],
  ["How we check a venue", "/methodology"],
];

export default function HomePage() {
  const venue = getVenueBySlug("harbour-kitchen-liverpool");
  const measurements = venue?.measurements;
  const width = (cm?: number) => (cm ? cm + " cm" : "Unknown");
  const route = [
    [
      "Entrance",
      width(measurements?.entranceWidthCm),
      "Clear opening at the front door.",
    ],
    [
      "Toilet doorway",
      width(measurements?.toiletDoorWidthCm),
      "Check this opening separately.",
    ],
    ["Transfer side", "Unknown", "Ask which side has space to transfer."],
  ];
  return (
    <div className="door-home">
      <SetChatContext page={{ kind: "home" }} />
      <section className="field-hero">
        <div className="field-wrap">
          <div className="hero-lead">
            <p className="field-label">
              Uckfield &nbsp; / &nbsp; Pilot in progress
            </p>
            <h1>
              Will I fit through
              <br /> both doors?
            </h1>
            <p>
              The front door is only the start. Compare the widths along your
              route and find out what you still need to ask.
            </p>
            <strong>All venues shown are examples.</strong>
            <div className="field-actions">
              <a href="#example">Try an example</a>
              <Link href="/submit-venue">Suggest a venue</Link>
            </div>
          </div>
          <figure
            className="field-art"
            aria-label="An illustrated café entrance"
          >
            <picture>
              <source
                media="(max-width: 767px)"
                srcSet="/field/facade-sm.svg"
              />
              {/* Native picture serves the two original Figma elevations. */}
              <img
                src="/field/facade.svg"
                alt=""
                width="533"
                height="611"
                fetchPriority="high"
              />
            </picture>
            <figcaption>{width(measurements?.entranceWidthCm)}</figcaption>
          </figure>
        </div>
      </section>
      <section
        id="example"
        className="field-wrap field-example"
        aria-labelledby="example-title"
      >
        <div className="field-between">
          <p className="field-label">Example 01 &nbsp; / &nbsp; Restaurant</p>
          <Link href="/methodology">How we measure</Link>
        </div>
        <h2 id="example-title">{venue?.name}</h2>
        <dl>
          {route.map(([key, value, hint], i) => (
            <div key={key}>
              <dt>
                0{i + 1} &nbsp; {key}
              </dt>
              <dd>{value}</dd>
              <dd>{hint}</dd>
            </div>
          ))}
        </dl>
        <div className="field-between">
          <p>A width alone can’t tell you whether you can make the turn.</p>
          <Link href="/venue/harbour-kitchen-liverpool#venue-fit">
            Compare with my chair
          </Link>
        </div>
        <Link href="/venue-finder">Browse example venues</Link>
      </section>
      <VenueQuestionBuilder initial="Space in the toilet" />
      <section className="field-wrap field-editorial">
        <figure>
          <Image
            src="/field/cafe.png"
            width={1280}
            height={960}
            sizes="(max-width:767px) 100vw, 50vw"
            alt="Two friends talking over coffee on a café terrace."
          />
          <figcaption>Illustrative image. No real venue is shown.</figcaption>
        </figure>
        <div>
          <p className="field-label">East Sussex &nbsp; / &nbsp; Local pilot</p>
          <h2>Where shall we meet?</h2>
          <p>
            Which café, pub or restaurant should we check first? We’re starting
            in Uckfield. Our first local checks are still to come.
          </p>
          <Link href="/submit-venue">Suggest a place in Uckfield</Link>
        </div>
      </section>
      <section className="field-wrap field-editorial field-guides">
        <div>
          <h2>Planning tools</h2>
          {tools.map(([title, href]) => (
            <Link key={href} href={href}>
              {title}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <Image
          src="/field/coffee.png"
          width={1536}
          height={1024}
          sizes="(max-width:767px) 100vw, 45vw"
          alt=""
        />
      </section>
    </div>
  );
}
