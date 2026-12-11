import { NextResponse } from "next/server";
import { z } from "zod";
import { askLearningAssistant } from "@/lib/ai/assistant-provider";

const RequestSchema = z.object({
  question: z.string().min(2).max(1000),
  includeUrdu: z.boolean().default(false),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question (2–1000 characters)." },
        { status: 400 }
      );
    }

    const reply = await askLearningAssistant(
      parsed.data.question,
      parsed.data.history,
      parsed.data.includeUrdu
    );

    return NextResponse.json(reply);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Assistant error." },
      { status: 500 }
    );
  }
}
