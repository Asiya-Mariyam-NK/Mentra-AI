import { callClaude } from "../claude";
import { TimingOutput } from "./timing";

export interface PathOutput {
  weeks: {
    weekNumber: number;
    resources: {
      title: string;
      url: string;
      type: "youtube" | "github" | "article" | "project";
      description: string;
      estimatedMinutes: number;
    }[];
    project: {
      title: string;
      description: string;
      deliverable: string;
    };
  }[];
}

export async function runPathAgent(
  timing: TimingOutput,
  interests: string[]
): Promise<PathOutput> {
  return callClaude<PathOutput>({
    system: `You are a Path Curator Agent. For each week in the schedule, find specific free learning resources.

Rules:
- ONLY use real, well-known YouTube channels and GitHub repos
- YouTube resources: use channels like freeCodeCamp, Traversy Media, The Net Ninja, Fireship, CodeWithHarry, Apna College, Striver (takeUforward), Jenny's Lectures
- GitHub resources: use repos like freeCodeCamp/freeCodeCamp, TheAlgorithms/Python, kamranahmedse/developer-roadmap, etc.
- Each week should have 4-6 resources
- Include at least 1 project per week
- Estimate realistic completion times
- URLs should be realistic patterns for these channels (e.g., https://youtube.com/watch?v=... or https://github.com/...)
- For YouTube URLs, use the channel URL format when exact video isn't known: https://www.youtube.com/@channelname
- For GitHub, use the actual repo URL`,
    prompt: `Create resource lists for this schedule:
${JSON.stringify(timing, null, 2)}

Student interests: ${interests.join(", ")}

Find specific free YouTube videos, GitHub repos, and project ideas for each week.`,
    toolName: "save_learning_path",
    toolDescription: "Save the curated learning path with resources per week",
    schema: {
      type: "object" as const,
      required: ["weeks"],
      properties: {
        weeks: {
          type: "array",
          items: {
            type: "object",
            required: ["weekNumber", "resources", "project"],
            properties: {
              weekNumber: { type: "number" },
              resources: {
                type: "array",
                items: {
                  type: "object",
                  required: [
                    "title",
                    "url",
                    "type",
                    "description",
                    "estimatedMinutes",
                  ],
                  properties: {
                    title: { type: "string" },
                    url: { type: "string" },
                    type: {
                      type: "string",
                      enum: ["youtube", "github", "article", "project"],
                    },
                    description: { type: "string" },
                    estimatedMinutes: { type: "number" },
                  },
                },
              },
              project: {
                type: "object",
                required: ["title", "description", "deliverable"],
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  deliverable: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
  });
}
