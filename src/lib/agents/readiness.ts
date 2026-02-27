import { callClaude } from "../claude";

export interface ReadinessOutput {
  overallScore: number;
  skillBreakdown: {
    skill: string;
    score: number;
    status: "strong" | "developing" | "gap";
  }[];
  gapAnalysis: {
    skill: string;
    importance: "critical" | "important" | "nice_to_have";
    suggestion: string;
  }[];
  matchedJobs: {
    title: string;
    company: string;
    matchPercentage: number;
    platform: string;
  }[];
  summary: string;
}

export async function scoreReadiness(
  careerPaths: string[],
  completedSkills: string[],
  totalSkills: string[],
  goal: string
): Promise<ReadinessOutput> {
  return callClaude<ReadinessOutput>({
    system: `You are a Job Readiness Scoring Agent for the Indian tech job market. Score a student's readiness for their target career based on skills completed vs market demands.

Consider real hiring trends on Naukri, LinkedIn India, and Instahyre. Be realistic but encouraging.
Score on 0-100 scale. Break down per skill. Identify gaps with actionable suggestions.
Include realistic job matches from Indian companies (TCS, Infosys, Wipro, Flipkart, Razorpay, Swiggy, Zerodha, etc.)`,
    prompt: `Score job readiness:
- Target career paths: ${careerPaths.join(", ")}
- Goal: ${goal}
- Completed skills: ${completedSkills.join(", ")}
- Total skills in roadmap: ${totalSkills.join(", ")}
- Completion rate: ${Math.round((completedSkills.length / Math.max(totalSkills.length, 1)) * 100)}%

Provide overall score, per-skill breakdown, gap analysis, and matched jobs.`,
    toolName: "save_readiness_score",
    toolDescription: "Save the job readiness score and analysis",
    schema: {
      type: "object" as const,
      required: [
        "overallScore",
        "skillBreakdown",
        "gapAnalysis",
        "matchedJobs",
        "summary",
      ],
      properties: {
        overallScore: { type: "number" },
        skillBreakdown: {
          type: "array",
          items: {
            type: "object",
            required: ["skill", "score", "status"],
            properties: {
              skill: { type: "string" },
              score: { type: "number" },
              status: {
                type: "string",
                enum: ["strong", "developing", "gap"],
              },
            },
          },
        },
        gapAnalysis: {
          type: "array",
          items: {
            type: "object",
            required: ["skill", "importance", "suggestion"],
            properties: {
              skill: { type: "string" },
              importance: {
                type: "string",
                enum: ["critical", "important", "nice_to_have"],
              },
              suggestion: { type: "string" },
            },
          },
        },
        matchedJobs: {
          type: "array",
          items: {
            type: "object",
            required: [
              "title",
              "company",
              "matchPercentage",
              "platform",
            ],
            properties: {
              title: { type: "string" },
              company: { type: "string" },
              matchPercentage: { type: "number" },
              platform: { type: "string" },
            },
          },
        },
        summary: { type: "string" },
      },
    },
  });
}
