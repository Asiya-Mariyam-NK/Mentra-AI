"use client";

import { useQuiz, QuizState } from "@/hooks/useQuiz";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  GraduationCap,
  Calendar,
  Code2,
  Lightbulb,
  Clock,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";

const BACKGROUNDS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Other Engineering",
  "Non-Engineering",
];

const YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Recent Graduate",
  "Working Professional",
];

const SKILLS = [
  "HTML/CSS",
  "JavaScript",
  "Python",
  "Java",
  "C/C++",
  "React",
  "Node.js",
  "SQL",
  "Git",
  "Data Structures",
  "Machine Learning",
  "Cloud/AWS",
  "Docker",
  "TypeScript",
  "Flutter/React Native",
  "None of these",
];

const INTERESTS = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Mobile App Development",
  "Data Science & ML",
  "DevOps & Cloud",
  "Cybersecurity",
  "Blockchain",
  "Game Development",
  "Competitive Programming",
  "UI/UX Design",
  "Open Source",
];

const GOALS = [
  "Land my first internship",
  "Get a full-time job at a product company",
  "Get a full-time job at a service company",
  "Crack FAANG/MAANG interviews",
  "Freelance/Build my own startup",
  "Upskill for a promotion",
  "Switch career to tech",
  "Prepare for higher studies (MS/MTech)",
];

const stepIcons = [GraduationCap, Calendar, Code2, Lightbulb, Clock, Target];
const stepTitles = [
  "What's your academic background?",
  "Which year are you in?",
  "What skills do you already have?",
  "What interests you the most?",
  "How many hours can you study daily?",
  "What's your primary goal?",
];

function OptionButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all duration-200
        hover:-translate-y-0.5
        ${
          selected
            ? "border-primary bg-primary/10 text-primary shadow-md shadow-primary/10"
            : "border-border hover:border-primary/30 hover:bg-secondary/50 hover:shadow-sm text-foreground"
        }`}
    >
      {children}
    </button>
  );
}

export default function QuizPage() {
  const { state, dispatch, canProceed } = useQuiz();
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const StepIcon = stepIcons[state.step];

  async function handleSubmit() {
    if (!session?.user?.id) {
      setError("Please sign in first.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          background: state.background,
          year: state.year,
          currentSkills: state.currentSkills,
          interests: state.interests,
          hoursPerDay: state.hoursPerDay,
          goal: state.goal,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit quiz");
      }

      const data = await res.json();
      router.push(`/dashboard?pathId=${data.learningPathId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <ProgressBar
          value={((state.step + 1) / 6) * 100}
          size="sm"
          className="mb-2"
        />
        <p className="text-sm text-muted-foreground">
          Step {state.step + 1} of 6
        </p>
      </div>

      <Card variant="elevated">
        <CardContent>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center h-10 w-10 rounded-full gradient-warm">
              <StepIcon className="h-5 w-5 text-white" />
            </div>
            <h2 className="font-display text-xl font-semibold tracking-tight">
              {stepTitles[state.step]}
            </h2>
          </div>

          {/* Step 0: Background */}
          {state.step === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BACKGROUNDS.map((bg) => (
                <OptionButton
                  key={bg}
                  selected={state.background === bg}
                  onClick={() =>
                    dispatch({ type: "SET_BACKGROUND", payload: bg })
                  }
                >
                  {bg}
                </OptionButton>
              ))}
            </div>
          )}

          {/* Step 1: Year */}
          {state.step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {YEARS.map((yr) => (
                <OptionButton
                  key={yr}
                  selected={state.year === yr}
                  onClick={() =>
                    dispatch({ type: "SET_YEAR", payload: yr })
                  }
                >
                  {yr}
                </OptionButton>
              ))}
            </div>
          )}

          {/* Step 2: Current Skills (multi-select) */}
          {state.step === 2 && (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                Select all that apply
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SKILLS.map((skill) => (
                  <OptionButton
                    key={skill}
                    selected={state.currentSkills.includes(skill)}
                    onClick={() =>
                      dispatch({ type: "TOGGLE_SKILL", payload: skill })
                    }
                  >
                    {skill}
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 3: Interests (multi-select) */}
          {state.step === 3 && (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                Select up to 3 that excite you most
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTERESTS.map((interest) => (
                  <OptionButton
                    key={interest}
                    selected={state.interests.includes(interest)}
                    onClick={() =>
                      dispatch({ type: "TOGGLE_INTEREST", payload: interest })
                    }
                  >
                    {interest}
                  </OptionButton>
                ))}
              </div>
            </>
          )}

          {/* Step 4: Hours per day */}
          {state.step === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <span className="font-display text-6xl font-extrabold text-gradient-warm">
                  {state.hoursPerDay}
                </span>
                <span className="text-xl text-muted-foreground ml-2">
                  hours/day
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={state.hoursPerDay}
                onChange={(e) =>
                  dispatch({
                    type: "SET_HOURS",
                    payload: parseInt(e.target.value),
                  })
                }
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>1 hr</span>
                <span>4 hrs</span>
                <span>8 hrs</span>
              </div>
            </div>
          )}

          {/* Step 5: Goal */}
          {state.step === 5 && (
            <div className="grid grid-cols-1 gap-3">
              {GOALS.map((goal) => (
                <OptionButton
                  key={goal}
                  selected={state.goal === goal}
                  onClick={() =>
                    dispatch({ type: "SET_GOAL", payload: goal })
                  }
                >
                  {goal}
                </OptionButton>
              ))}
            </div>
          )}

          {error && (
            <p className="mt-4 text-sm text-red-500">{error}</p>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <Button
              variant="ghost"
              onClick={() => dispatch({ type: "PREV_STEP" })}
              disabled={state.step === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            {state.step < 5 ? (
              <Button
                onClick={() => dispatch({ type: "NEXT_STEP" })}
                disabled={!canProceed()}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    AI is analyzing...
                  </>
                ) : (
                  <>
                    Generate My Roadmap
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
