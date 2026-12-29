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
  return (
    <>
      <VenueQuestionBuilder
        initial={topic === "quiet" ? "A quieter table" : "Step-free entry"}
      />
      <VenueQuestionsTool />
    </>
  );
}
