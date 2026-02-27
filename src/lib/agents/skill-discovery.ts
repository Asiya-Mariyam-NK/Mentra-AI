import { callClaude } from "../claude";

interface QuizInput {
  background: string;
  year: string;
  currentSkills: string[];
  interests: string[];
  hoursPerDay: number;
  goal: string;
}

export interface SkillDiscoveryOutput {
  skillClusters: {
    name: string;
    skills: string[];
    relevance: "high" | "medium" | "low";
  }[];
  careerPaths: {
    title: string;
    description: string;
    matchScore: number;
  }[];
  summary: string;
}

export async function runSkillDiscovery(
  quiz: QuizInput
): Promise<SkillDiscoveryOutput> {
  return callClaude<SkillDiscoveryOutput>({
    system: `You are a Skill Discovery Agent for Indian engineering students. Analyze the student's background, current skills, and interests to identify:
1. Skill clusters they should develop (grouped by domain)
2. Top 3 career paths that match their profile
3. A brief summary of your analysis

Focus on the Indian job market (Naukri, LinkedIn India, Instahyre). Consider current 2025 trends in tech hiring.
Be specific and practical. Map their background to real skills demanded by companies.`,
    prompt: `Analyze this student profile:
- Background: ${quiz.background}
- Year: ${quiz.year}
- Current Skills: ${quiz.currentSkills.join(", ")}
- Interests: ${quiz.interests.join(", ")}
- Daily study hours: ${quiz.hoursPerDay}
- Goal: ${quiz.goal}

Identify skill clusters and career paths.`,
    toolName: "save_skill_analysis",
    toolDescription:
      "Save the skill discovery analysis with clusters and career paths",
    schema: {
      type: "object" as const,
      required: ["skillClusters", "careerPaths", "summary"],
      properties: {
        skillClusters: {
          type: "array",
          items: {
            type: "object",
            required: ["name", "skills", "relevance"],
            properties: {
              name: { type: "string" },
              skills: { type: "array", items: { type: "string" } },
              relevance: {
                type: "string",
                enum: ["high", "medium", "low"],
              },
            },
          },
        },
        careerPaths: {
          type: "array",
          items: {
            type: "object",
            required: ["title", "description", "matchScore"],
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              matchScore: { type: "number" },
            },
          },
        },
        summary: { type: "string" },
      },
    },
  });
}
