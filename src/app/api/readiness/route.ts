import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  learningPaths,
  weeklyModules,
  resources,
  progressEntries,
  readinessScores,
} from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { scoreReadiness } from "@/lib/agents/readiness";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { learningPathId } = await req.json();

    const path = db
      .select()
      .from(learningPaths)
      .where(
        and(
          eq(learningPaths.id, learningPathId),
          eq(learningPaths.userId, session.user.id)
        )
      )
      .get();

    if (!path) {
      return NextResponse.json(
        { error: "Learning path not found" },
        { status: 404 }
      );
    }

    // Get all modules and resources
    const modules = db
      .select()
      .from(weeklyModules)
      .where(eq(weeklyModules.learningPathId, learningPathId))
      .all();

    const allResources = [];
    const completedSkills: string[] = [];
    const totalSkills: string[] = [];

    for (const mod of modules) {
      const weekResources = db
        .select()
        .from(resources)
        .where(eq(resources.weeklyModuleId, mod.id))
        .all();

      for (const resource of weekResources) {
        allResources.push(resource);
        totalSkills.push(resource.title);

        const progress = db
          .select()
          .from(progressEntries)
          .where(
            and(
              eq(progressEntries.userId, session.user.id),
              eq(progressEntries.resourceId, resource.id),
              eq(progressEntries.completed, true)
            )
          )
          .get();

        if (progress) {
          completedSkills.push(resource.title);
        }
      }
    }

    const careerPaths: string[] = JSON.parse(path.careerPaths);

    const readiness = await scoreReadiness(
      careerPaths,
      completedSkills,
      totalSkills,
      path.description
    );

    // Save score
    db.insert(readinessScores)
      .values({
        userId: session.user.id,
        learningPathId,
        overallScore: readiness.overallScore,
        skillBreakdown: JSON.stringify(readiness.skillBreakdown),
        gapAnalysis: JSON.stringify(readiness.gapAnalysis),
        matchedJobs: JSON.stringify(readiness.matchedJobs),
      })
      .run();

    return NextResponse.json(readiness);
  } catch (error) {
    console.error("Readiness score error:", error);
    return NextResponse.json(
      { error: "Failed to calculate readiness score" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const latest = db
      .select()
      .from(readinessScores)
      .where(eq(readinessScores.userId, session.user.id))
      .orderBy(desc(readinessScores.createdAt))
      .get();

    if (!latest) {
      return NextResponse.json({ score: null });
    }

    return NextResponse.json({
      score: {
        overallScore: latest.overallScore,
        skillBreakdown: JSON.parse(latest.skillBreakdown),
        gapAnalysis: JSON.parse(latest.gapAnalysis),
        matchedJobs: JSON.parse(latest.matchedJobs),
        createdAt: latest.createdAt,
      },
    });
  } catch (error) {
    console.error("Readiness fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch readiness" },
      { status: 500 }
    );
  }
}
