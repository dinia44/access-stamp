import Link from "next/link";
export function BottomVenueCTA() {
  return (
    <section className="field-wrap border-t border-current py-8">
      <h2 className="text-2xl font-bold">
        Which place should we check in Uckfield?
      </h2>
      <Link
        href="/submit-venue"
        className="inline-block py-3 font-semibold underline"
      >
        Suggest a venue →
      </Link>
    </section>
  );
}
