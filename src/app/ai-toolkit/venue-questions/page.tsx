import { VenueQuestionBuilder } from "@/components/venue-question-builder";
import type { Metadata } from "next";
import { VenueQuestionsTool } from "@/components/ai-toolkit/tools/venue-questions-tool";

export const metadata: Metadata = {
  alternates: { canonical: "/ai-toolkit/venue-questions" },
  title: "Venue Access Question Generator",
  description:
    "Practical questions and messages to ask venues before you visit.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const initial =
    topic === "quiet"
      ? "A quieter table"
      : topic === "toilet"
        ? "Space in the toilet"
        : topic === "entrance"
          ? "Entrance width"
          : topic === "turns"
            ? "Turning space"
            : topic === "widths"
              ? "Door widths"
              : "Step-free entry";
  return (
    <>
      <header className="field-wrap py-6">
        <p className="field-label">On this device</p>
        <h1 className="text-3xl font-bold">Write a message to a venue</h1>
        <p>Edit a draft here and copy it into your own message.</p>
      </header>
      <VenueQuestionBuilder
        key={initial}
        initial={initial}
        comparison={Boolean(topic && topic !== "quiet")}
      />
      <details className="field-wrap my-8 border-y border-current">
        <summary className="cursor-pointer py-6 text-xl font-semibold">
          Generate a tailored list online
        </summary>
        <VenueQuestionsTool />
      </details>
    </>
  );
}
