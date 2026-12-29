import type { Metadata } from "next";
import { LetterBuilderTool } from "@/components/ai-toolkit/tools/letter-builder-tool";

export const metadata: Metadata = {
  alternates: { canonical: "/ai-toolkit/letter-builder" },
  title: "Letter Builder",
  description: "Draft letters and emails for PIP, work adjustments, school support, care, and more.",
};

export default function Page() {
  return <LetterBuilderTool />;
}
