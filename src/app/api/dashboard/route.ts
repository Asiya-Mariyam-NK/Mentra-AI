import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  learningPaths,
  weeklyModules,
  resources,
  progressEntries,
  streaks,
  readinessScores,
} from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get active learning path
    const activePath = db
      .select()
      .from(learningPaths)
      .where(
        and(
          eq(learningPaths.userId, userId),
          eq(learningPaths.status, "active")
        )
      )
      .orderBy(desc(learningPaths.createdAt))
      .get();

    if (!activePath) {
      return NextResponse.json({ hasPath: false });
    }

    // Get all modules with resources and progress
    const modules = db
      .select()
      .from(weeklyModules)
      .where(eq(weeklyModules.learningPathId, activePath.id))
      .all();

    const weeksData = [];
    let totalResources = 0;
    let completedResources = 0;

    for (const mod of modules) {
      const weekResources = db
        .select()
        .from(resources)
        .where(eq(resources.weeklyModuleId, mod.id))
        .all();

      const resourcesWithProgress = weekResources.map((r) => {
        const progress = db
          .select()
          .from(progressEntries)
          .where(
            and(
              eq(progressEntries.userId, userId),
              eq(progressEntries.resourceId, r.id)
            )
          )
          .get();

        totalResources++;
        if (progress?.completed) completedResources++;

        return {
          ...r,
          completed: progress?.completed ?? false,
        };
      });

      weeksData.push({
        ...mod,
        project: mod.project ? JSON.parse(mod.project) : null,
        resources: resourcesWithProgress,
        completionRate:
          weekResources.length > 0
            ? resourcesWithProgress.filter((r) => r.completed).length /
              weekResources.length
            : 0,
      });
    }

    // Get current streak
    const allStreaks = db
      .select()
      .from(streaks)
      .where(eq(streaks.userId, userId))
      .orderBy(desc(streaks.date))
      .all();

    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (allStreaks.some((s) => s.date === dateStr)) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }

    // Get latest readiness score
    const latestScore = db
      .select()
      .from(readinessScores)
      .where(eq(readinessScores.userId, userId))
      .orderBy(desc(readinessScores.createdAt))
      .get();

    return NextResponse.json({
      hasPath: true,
      path: {
        id: activePath.id,
        title: activePath.title,
        description: activePath.description,
        careerPaths: JSON.parse(activePath.careerPaths),
        skillClusters: JSON.parse(activePath.skillClusters),
      },
      weeks: weeksData.sort((a, b) => a.weekNumber - b.weekNumber),
      stats: {
        totalResources,
        completedResources,
        overallProgress:
          totalResources > 0
            ? Math.round((completedResources / totalResources) * 100)
            : 0,
        currentStreak,
        readinessScore: latestScore?.overallScore ?? null,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard" },
      { status: 500 }
    );
  }
}
