import { callClaude } from "../claude";
import { SkillDiscoveryOutput } from "./skill-discovery";

export interface TimingOutput {
  weeks: {
    weekNumber: number;
    title: string;
    description: string;
    priority: "now" | "later" | "optional";
    skills: string[];
  }[];
}

export async function runTimingAgent(
  skillAnalysis: SkillDiscoveryOutput,
  hoursPerDay: number,
  goal: string
): Promise<TimingOutput> {
  return callClaude<TimingOutput>({
    system: `You are a Timing & Prioritization Agent. Given a skill analysis, organize skills into a 4-week learning schedule.

Rules:
- Week 1: Foundation/prerequisites (priority: "now")
- Week 2: Core skills building on week 1 (priority: "now")
- Week 3: Advanced/applied skills (priority: "later")
- Week 4: Specialization & projects (priority: "later")
- Mark truly optional nice-to-haves as "optional"
- Consider the student's available hours per day
- Each week should be achievable within the given daily hours
- Focus on the highest-relevance skill clusters first`,
    prompt: `Student has ${hoursPerDay} hours/day. Goal: ${goal}

Skill Analysis:
${JSON.stringify(skillAnalysis, null, 2)}

Create a 4-week schedule prioritizing skills by urgency.`,
    toolName: "save_timing_schedule",
    toolDescription: "Save the 4-week timing and prioritization schedule",
    schema: {
      type: "object" as const,
      required: ["weeks"],
      properties: {
        weeks: {
          type: "array",
          items: {
            type: "object",
            required: [
              "weekNumber",
              "title",
              "description",
              "priority",
              "skills",
            ],
            properties: {
              weekNumber: { type: "number" },
              title: { type: "string" },
              description: { type: "string" },
              priority: {
                type: "string",
                enum: ["now", "later", "optional"],
              },
              skills: { type: "array", items: { type: "string" } },
            },
          },
        },
      },
    },
  });
}
