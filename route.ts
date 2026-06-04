import { NextRequest, NextResponse } from "next/server";
import { generateWithAI, buildNotesPrompt, buildMCQPrompt, buildSubjectivePrompt, buildFormulaPrompt, buildPYQPrompt } from "@/lib/openrouter";

export async function POST(req: NextRequest) {
  try {
    const { type, className, subject, chapter, model } = await req.json();

    if (!type || !className || !subject || !chapter) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let prompt = "";
    let systemPrompt = "You are an expert educator and curriculum designer for Indian schools. Generate accurate, comprehensive, and student-friendly content.";

    switch (type) {
      case "notes":
        prompt = buildNotesPrompt(className, subject, chapter);
        break;
      case "mcq":
        prompt = buildMCQPrompt(className, subject, chapter);
        systemPrompt += " Always respond with valid JSON array only, no additional text.";
        break;
      case "subjective":
        prompt = buildSubjectivePrompt(className, subject, chapter);
        systemPrompt += " Always respond with valid JSON array only, no additional text.";
        break;
      case "formula":
        prompt = buildFormulaPrompt(className, subject, chapter);
        break;
      case "pyq":
        prompt = buildPYQPrompt(className, subject, chapter);
        systemPrompt += " Always respond with valid JSON array only, no additional text.";
        break;
      default:
        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    const content = await generateWithAI({ prompt, systemPrompt, model });
    return NextResponse.json({ content, type });
  } catch (error) {
    console.error("AI generate error:", error);
    const message = error instanceof Error ? error.message : "AI generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
