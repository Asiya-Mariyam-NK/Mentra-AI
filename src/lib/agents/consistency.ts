import { db } from "../db";
import { resources, progressEntries, weeklyModules } from "../db/schema";
import { eq, and, count } from "drizzle-orm";

const UNLOCK_THRESHOLD = 0.8; // 80%

export interface ConsistencyResult {
  weekNumber: number;
  totalResources: number;
  completedResources: number;
  completionRate: number;
  canUnlockNext: boolean;
}

export async function checkWeekCompletion(
  userId: string,
  weeklyModuleId: string
): Promise<ConsistencyResult> {
  const mod = db
    .select()
    .from(weeklyModules)
    .where(eq(weeklyModules.id, weeklyModuleId))
    .get();

  if (!mod) {
    throw new Error("Weekly module not found");
  }

  const weekResources = db
    .select()
    .from(resources)
    .where(eq(resources.weeklyModuleId, weeklyModuleId))
    .all();

  const totalResources = weekResources.length;

  let completedResources = 0;
  for (const resource of weekResources) {
    const entry = db
      .select()
      .from(progressEntries)
      .where(
        and(
          eq(progressEntries.userId, userId),
          eq(progressEntries.resourceId, resource.id),
          eq(progressEntries.completed, true)
        )
      )
      .get();
    if (entry) completedResources++;
  }

  const completionRate =
    totalResources > 0 ? completedResources / totalResources : 0;

  return {
    weekNumber: mod.weekNumber,
    totalResources,
    completedResources,
    completionRate,
    canUnlockNext: completionRate >= UNLOCK_THRESHOLD,
  };
}

export async function tryUnlockNextWeek(
  userId: string,
  learningPathId: string,
  currentWeekNumber: number
): Promise<boolean> {
  const currentModule = db
    .select()
    .from(weeklyModules)
    .where(
      and(
        eq(weeklyModules.learningPathId, learningPathId),
        eq(weeklyModules.weekNumber, currentWeekNumber)
      )
    )
    .get();

  if (!currentModule) return false;

  const result = await checkWeekCompletion(userId, currentModule.id);

  if (result.canUnlockNext) {
    const nextModule = db
      .select()
      .from(weeklyModules)
      .where(
        and(
          eq(weeklyModules.learningPathId, learningPathId),
          eq(weeklyModules.weekNumber, currentWeekNumber + 1)
        )
      )
      .get();

    if (nextModule && !nextModule.isUnlocked) {
      db.update(weeklyModules)
        .set({ isUnlocked: true })
        .where(eq(weeklyModules.id, nextModule.id))
        .run();
      return true;
    }
  }

  return false;
}
