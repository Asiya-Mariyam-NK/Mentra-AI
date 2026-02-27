import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  progressEntries,
  streaks,
  resources,
  weeklyModules,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { tryUnlockNextWeek } from "@/lib/agents/consistency";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { resourceId, completed } = await req.json();

    if (!resourceId) {
      return NextResponse.json(
        { error: "resourceId is required" },
        { status: 400 }
      );
    }

    // Upsert progress entry
    const existing = db
      .select()
      .from(progressEntries)
      .where(
        and(
          eq(progressEntries.userId, session.user.id),
          eq(progressEntries.resourceId, resourceId)
        )
      )
      .get();

    if (existing) {
      db.update(progressEntries)
        .set({
          completed: completed ?? true,
          completedAt: completed ? new Date() : null,
        })
        .where(eq(progressEntries.id, existing.id))
        .run();
    } else {
      db.insert(progressEntries)
        .values({
          userId: session.user.id,
          resourceId,
          completed: completed ?? true,
          completedAt: completed ? new Date() : null,
        })
        .run();
    }

    // Record streak for today
    const today = new Date().toISOString().split("T")[0];
    const todayStreak = db
      .select()
      .from(streaks)
      .where(
        and(
          eq(streaks.userId, session.user.id),
          eq(streaks.date, today)
        )
      )
      .get();

    if (todayStreak) {
      db.update(streaks)
        .set({ activityCount: todayStreak.activityCount + 1 })
        .where(eq(streaks.id, todayStreak.id))
        .run();
    } else {
      db.insert(streaks)
        .values({ userId: session.user.id, date: today })
        .run();
    }

    // Check if this unlocks the next week
    const resource = db
      .select()
      .from(resources)
      .where(eq(resources.id, resourceId))
      .get();

    let unlockedNext = false;
    if (resource) {
      const mod = db
        .select()
        .from(weeklyModules)
        .where(eq(weeklyModules.id, resource.weeklyModuleId))
        .get();

      if (mod) {
        unlockedNext = await tryUnlockNextWeek(
          session.user.id,
          mod.learningPathId,
          mod.weekNumber
        );
      }
    }

    return NextResponse.json({ success: true, unlockedNext });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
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

    const entries = db
      .select()
      .from(progressEntries)
      .where(eq(progressEntries.userId, session.user.id))
      .all();

    return NextResponse.json({ entries });
  } catch (error) {
    console.error("Progress fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}
