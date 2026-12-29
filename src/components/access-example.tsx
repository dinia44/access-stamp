import Image from "next/image";
import Link from "next/link";
import { EXAMPLE_VENUE_PHOTOS } from "@/lib/venue-photo-examples";
import { getVenueBySlug } from "@/data/venues";

export function AccessExample() {
  const entrance = EXAMPLE_VENUE_PHOTOS.entrance;
  const measurements = getVenueBySlug(
    "harbour-kitchen-liverpool",
  )?.measurements;
  return (
    <section className="access-example">
      <figure>
        <Image
          width={400}
          height={600}
          sizes="(min-width:840px) 280px, 75vw"
          src={entrance.src}
          alt={entrance.alt}
        />
        <figcaption>
          Example photo ·{" "}
          <a href={entrance.source}>{entrance.credit} / Unsplash</a>
        </figcaption>
      </figure>
      <div>
        <p className="field-label">
          Example only &nbsp; / &nbsp; Recording a doorway
        </p>
        <h2>Photograph the route. Measure the gap.</h2>
        <p>
          Stand far enough back to show the approach and threshold. With the
          door open, measure the clear space between the door and the opposite
          frame at the narrowest point.
        </p>
        <dl>
          <div>
            <dt>Front door</dt>
            <dd>
              {measurements?.entranceWidthCm
                ? measurements.entranceWidthCm + " cm"
                : "Unknown"}
            </dd>
          </div>
          <div>
            <dt>Toilet door</dt>
            <dd>
              {measurements?.toiletDoorWidthCm
                ? measurements.toiletDoorWidthCm + " cm"
                : "Unknown"}
            </dd>
          </div>
        </dl>
        <p className="text-sm">
          These are sample measurements from our example listing. The photograph
          is from a different place.
        </p>
        <Link href="/venue/harbour-kitchen-liverpool">
          See how the listing reads →
        </Link>
      </div>
    </section>
  );
}
