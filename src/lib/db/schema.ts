import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const quizResponses = sqliteTable("quiz_responses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  background: text("background").notNull(),
  year: text("year").notNull(),
  currentSkills: text("current_skills").notNull(), // JSON array
  interests: text("interests").notNull(), // JSON array
  hoursPerDay: integer("hours_per_day").notNull(),
  goal: text("goal").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const learningPaths = sqliteTable("learning_paths", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  quizResponseId: text("quiz_response_id")
    .notNull()
    .references(() => quizResponses.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  careerPaths: text("career_paths").notNull(), // JSON array of career path strings
  skillClusters: text("skill_clusters").notNull(), // JSON array
  status: text("status").notNull().default("active"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const weeklyModules = sqliteTable("weekly_modules", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  learningPathId: text("learning_path_id")
    .notNull()
    .references(() => learningPaths.id),
  weekNumber: integer("week_number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority").notNull(), // "now" | "later" | "optional"
  isUnlocked: integer("is_unlocked", { mode: "boolean" }).notNull().default(false),
  project: text("project"), // JSON: weekly project description
});

export const resources = sqliteTable("resources", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  weeklyModuleId: text("weekly_module_id")
    .notNull()
    .references(() => weeklyModules.id),
  title: text("title").notNull(),
  url: text("url").notNull(),
  type: text("type").notNull(), // "youtube" | "github" | "article" | "project"
  description: text("description").notNull(),
  estimatedMinutes: integer("estimated_minutes").notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const progressEntries = sqliteTable("progress_entries", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  resourceId: text("resource_id")
    .notNull()
    .references(() => resources.id),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  verificationScore: real("verification_score"),
});

export const streaks = sqliteTable("streaks", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  date: text("date").notNull(), // YYYY-MM-DD
  activityCount: integer("activity_count").notNull().default(1),
});

export const readinessScores = sqliteTable("readiness_scores", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  learningPathId: text("learning_path_id")
    .notNull()
    .references(() => learningPaths.id),
  overallScore: real("overall_score").notNull(),
  skillBreakdown: text("skill_breakdown").notNull(), // JSON
  gapAnalysis: text("gap_analysis").notNull(), // JSON
  matchedJobs: text("matched_jobs").notNull(), // JSON
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
