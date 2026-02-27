import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { runAgentPipeline } from "@/lib/agents";
import { z } from "zod/v4";

const quizSchema = z.object({
  background: z.string().min(1),
  year: z.string().min(1),
  currentSkills: z.array(z.string()).min(1),
  interests: z.array(z.string()).min(1),
  hoursPerDay: z.number().min(1).max(8),
  goal: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = quizSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quiz data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await runAgentPipeline(session.user.id, parsed.data);

    return NextResponse.json({
      learningPathId: result.learningPathId,
      summary: result.skillAnalysis.summary,
      careerPaths: result.skillAnalysis.careerPaths,
    });
  } catch (error) {
    console.error("Quiz submit error:", error);
    return NextResponse.json(
      { error: "Failed to generate learning path. Please try again." },
      { status: 500 }
    );
  }
}
