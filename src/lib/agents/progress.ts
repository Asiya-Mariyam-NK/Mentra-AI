import { callClaude } from "../claude";

export interface VerificationOutput {
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export async function generateVerificationQuestions(
  resourceTitle: string,
  resourceDescription: string,
  resourceType: string
): Promise<VerificationOutput> {
  return callClaude<VerificationOutput>({
    system: `You are a Progress Verification Agent. Generate 3 quick-check questions to verify that a student actually learned from a resource. Questions should test understanding, not memorization.`,
    prompt: `Generate 3 verification questions for this resource:
- Title: ${resourceTitle}
- Type: ${resourceType}
- Description: ${resourceDescription}

Questions should be multiple choice (4 options each) and test practical understanding.`,
    toolName: "save_verification_questions",
    toolDescription: "Save verification questions for the completed resource",
    schema: {
      type: "object" as const,
      required: ["questions"],
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            required: [
              "question",
              "options",
              "correctIndex",
              "explanation",
            ],
            properties: {
              question: { type: "string" },
              options: {
                type: "array",
                items: { type: "string" },
              },
              correctIndex: { type: "number" },
              explanation: { type: "string" },
            },
          },
        },
      },
    },
  });
}
