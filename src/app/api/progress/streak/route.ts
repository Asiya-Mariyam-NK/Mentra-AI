import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { streaks } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allStreaks = db
      .select()
      .from(streaks)
      .where(eq(streaks.userId, session.user.id))
      .orderBy(desc(streaks.date))
      .all();

    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];

      const hasActivity = allStreaks.some((s) => s.date === dateStr);
      if (hasActivity) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }

    return NextResponse.json({
      currentStreak,
      totalDays: allStreaks.length,
      streakDates: allStreaks.map((s) => ({
        date: s.date,
        count: s.activityCount,
      })),
    });
  } catch (error) {
    console.error("Streak fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch streak" },
      { status: 500 }
    );
  }
}
