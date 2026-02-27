import { runSkillDiscovery } from "./skill-discovery";
import { runTimingAgent } from "./timing";
import { runPathAgent } from "./path";
import { db } from "../db";
import {
  quizResponses,
  learningPaths,
  weeklyModules,
  resources,
} from "../db/schema";

interface QuizData {
  background: string;
  year: string;
  currentSkills: string[];
  interests: string[];
  hoursPerDay: number;
  goal: string;
}

export async function runAgentPipeline(userId: string, quiz: QuizData) {
  // Step 1: Save quiz response
  const quizId = crypto.randomUUID();
  db.insert(quizResponses)
    .values({
      id: quizId,
      userId,
      background: quiz.background,
      year: quiz.year,
      currentSkills: JSON.stringify(quiz.currentSkills),
      interests: JSON.stringify(quiz.interests),
      hoursPerDay: quiz.hoursPerDay,
      goal: quiz.goal,
    })
    .run();

  // Step 2: Agent 1 - Skill Discovery
  const skillAnalysis = await runSkillDiscovery(quiz);

  // Step 3: Agent 2 - Timing
  const timing = await runTimingAgent(
    skillAnalysis,
    quiz.hoursPerDay,
    quiz.goal
  );

  // Step 4: Agent 3 - Path Curation
  const path = await runPathAgent(timing, quiz.interests);

  // Step 5: Store results in DB
  const learningPathId = crypto.randomUUID();
  db.insert(learningPaths)
    .values({
      id: learningPathId,
      userId,
      quizResponseId: quizId,
      title: skillAnalysis.careerPaths[0]?.title || "Your Learning Path",
      description: skillAnalysis.summary,
      careerPaths: JSON.stringify(
        skillAnalysis.careerPaths.map((cp) => cp.title)
      ),
      skillClusters: JSON.stringify(skillAnalysis.skillClusters),
      status: "active",
    })
    .run();

  // Store weekly modules and resources
  for (const week of timing.weeks) {
    const moduleId = crypto.randomUUID();
    const weekPath = path.weeks.find((w) => w.weekNumber === week.weekNumber);

    db.insert(weeklyModules)
      .values({
        id: moduleId,
        learningPathId,
        weekNumber: week.weekNumber,
        title: week.title,
        description: week.description,
        priority: week.priority,
        isUnlocked: week.weekNumber === 1, // Week 1 is always unlocked
        project: weekPath?.project
          ? JSON.stringify(weekPath.project)
          : null,
      })
      .run();

    // Store resources for this week
    if (weekPath?.resources) {
      weekPath.resources.forEach((resource, idx) => {
        db.insert(resources)
          .values({
            id: crypto.randomUUID(),
            weeklyModuleId: moduleId,
            title: resource.title,
            url: resource.url,
            type: resource.type,
            description: resource.description,
            estimatedMinutes: resource.estimatedMinutes,
            orderIndex: idx,
          })
          .run();
      });
    }
  }

  return {
    learningPathId,
    skillAnalysis,
    timing,
    path,
  };
}
