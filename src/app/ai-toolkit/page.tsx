import Link from "next/link";
import type { Metadata } from "next";
import { ToolkitTrustStrip } from "@/components/ai-toolkit/toolkit-trust-strip";
import { PUBLIC_AI_TOOLKIT_TOOLS } from "@/lib/ai-toolkit/tools-meta";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Planning tools, letters and checklists",
  description:
    "Guided tools to create drafts, checklists, and next steps for work, venues, benefits, and access planning. Designed to support preparation, not replace professional advice.",
  path: "/ai-toolkit",
});

const previews: Record<string, string> = {
  "letter-builder":
    "Could we agree a date to try the new desk and check whether I can reach the controls?",
  "venue-questions":
    "Which side of the toilet has space for a transfer? Could you send a photo from the doorway?",
  "venue-fit-planner":
    "The example entrance is 92 cm wide. The toilet doorway is 80 cm. The space beside the toilet is still unknown.",
  "access-needs-profiler":
    "Before the appointment, ask where the step-free entrance is. Save the reply with your booking.",
  "evidence-checklist":
    "Keep your original request, the reply and a dated example of what happened next.",
  "article-companion":
    "Which part of this guide applies to my journey? Make a list of what I should ask the operator.",
};
export default function AiToolkitPage() {
  return (
    <div className="field-wrap tool-index">
      <header className="index-head">
        <p className="field-label">Planning tools</p>
        <h1>What do you want to do?</h1>
        <p>
          Open a task to see an example. If you’re unsure where to begin,{" "}
          <Link href="/ask">ask Access Stamp</Link>.
        </p>
      </header>
      {["Plan a visit", "Prepare a request"].map((group, i) => (
        <section key={group}>
          <h2>{group}</h2>
          <div>
            {PUBLIC_AI_TOOLKIT_TOOLS.filter(
              (tool) => tool.id.startsWith("venue-") === (i === 0),
            ).map((tool, j) => (
              <details name={"tools-" + i} key={tool.id} open={j === 0}>
                <summary>
                  {tool.id === "venue-fit-planner"
                    ? "Compare two example doorways"
                    : tool.title}
                </summary>
                <div className="tool-example">
                  <div>
                    <p className="field-label">Example</p>
                    <p>{previews[tool.id]}</p>
                  </div>
                  <Link href={tool.href}>
                    {tool.id === "venue-questions"
                      ? "Write a message"
                      : tool.id === "venue-fit-planner"
                        ? "Browse example venues"
                        : tool.shortTitle}{" "}
                    →
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
      <ToolkitTrustStrip />
    </div>
  );
}
