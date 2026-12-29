import { NextResponse } from "next/server";
import { runToolkitTool } from "@/lib/ai-toolkit/run";
import type { ToolkitInputMap, ToolkitToolId } from "@/lib/ai-toolkit/types";

const TOOL_IDS: ToolkitToolId[] = [
  "access-needs-profiler",
  "letter-builder",
  "evidence-checklist",
  "article-companion",
  "venue-questions",
  "tribunal-bundle-helper",
  "venue-fit-planner",
];

type Body = {
  tool: ToolkitToolId;
  input: ToolkitInputMap[ToolkitToolId];
};

function isToolId(v: unknown): v is ToolkitToolId {
  return typeof v === "string" && TOOL_IDS.includes(v as ToolkitToolId);
}

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (raw.length > 24000)
      return NextResponse.json(
        { error: "Please use a shorter description." },
        { status: 413 },
      );
    const body = JSON.parse(raw) as Body;
    if (
      !body ||
      !isToolId(body.tool) ||
      !body.input ||
      typeof body.input !== "object" ||
      Array.isArray(body.input) ||
      !Object.values(body.input).every(
        (v) =>
          typeof v === "string" ||
          typeof v === "number" ||
          (Array.isArray(v) && v.every((t) => typeof t === "string")),
      )
    ) {
      return NextResponse.json(
        { error: "Invalid tool or input" },
        { status: 400 },
      );
    }

    const fields: Record<ToolkitToolId, string[]> = {
      "access-needs-profiler": [
        "area",
        "whatHappened",
        "supportNeeded",
        "outputType",
      ],
      "letter-builder": [
        "letterType",
        "recipient",
        "whatHappened",
        "askingFor",
        "tone",
      ],
      "evidence-checklist": [
        "topicArea",
        "situationSummary",
        "decisionOrRequest",
      ],
      "article-companion": ["articleTitle", "situation", "desiredOutcome"],
      "venue-questions": ["venueType", "visitPurpose"],
      "venue-fit-planner": ["venueName", "location", "userNeeds"],
      "tribunal-bundle-helper": ["benefitArea", "issueSummary"],
    };
    const input = body.input as Record<string, unknown>;
    if (
      fields[body.tool].some((key) => typeof input[key] !== "string") ||
      (body.tool === "venue-questions" && !Array.isArray(input.accessNeeds))
    ) {
      return NextResponse.json(
        { error: "Please complete the required fields." },
        { status: 400 },
      );
    }
    delete input.conditionOrNeeds;
    const result = await runToolkitTool(
      body.tool,
      body.input as ToolkitInputMap[typeof body.tool],
    );
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof SyntaxError)
      return NextResponse.json(
        { error: "Invalid form data." },
        { status: 400 },
      );
    return NextResponse.json({ error: "Toolkit run failed" }, { status: 500 });
  }
}
