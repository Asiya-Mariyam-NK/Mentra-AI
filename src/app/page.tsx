"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Clock,
  Route,
  Shield,
  TrendingUp,
  Target,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { SignInButton } from "@/components/sign-in-button";

const steps = [
  {
    num: "1",
    title: "Take the Quiz",
    desc: "Answer 6 quick questions about your background, skills, and goals.",
  },
  {
    num: "2",
    title: "AI Analyzes",
    desc: "6 AI agents collaborate to build your personalized roadmap.",
  },
  {
    num: "3",
    title: "Learn & Build",
    desc: "Follow curated YouTube/GitHub resources with weekly projects.",
  },
  {
    num: "4",
    title: "Get Job Ready",
    desc: "Track progress, maintain streaks, and score your readiness.",
  },
];

const agents = [
  {
    icon: Brain,
    name: "Skill Discovery",
    desc: "Maps your background to trending job skills and 3 career paths.",
    color: "border-l-amber-500",
  },
  {
    icon: Clock,
    name: "Timing Agent",
    desc: "Prioritizes what to learn now, later, or skip entirely.",
    color: "border-l-teal-500",
  },
  {
    icon: Route,
    name: "Path Curator",
    desc: "Finds the best free YouTube and GitHub resources for each skill.",
    color: "border-l-orange-500",
  },
  {
    icon: Shield,
    name: "Consistency Guard",
    desc: "Enforces 80% completion before unlocking the next week.",
    color: "border-l-emerald-500",
  },
  {
    icon: TrendingUp,
    name: "Progress Verifier",
    desc: "Generates quiz questions to verify you actually learned the material.",
    color: "border-l-cyan-500",
  },
  {
    icon: Target,
    name: "Readiness Scorer",
    desc: "Scores your job readiness against real market demands.",
    color: "border-l-rose-500",
  },
];

export default function LandingPage() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Gradient blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/20 via-accent/10 to-transparent blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-36">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-8">
              <Sparkles className="h-4 w-4" />
              Powered by 6 AI Agents
            </div>
            <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tighter mb-6">
              Stop{" "}
              <span className="text-gradient-warm">
                Skill Confusion
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              AI agents analyze your background and generate a personalized 4-week
              learning roadmap with free resources. Built for Indian engineering
              students.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {session ? (
                <Button size="lg" onClick={() => router.push("/quiz")}>
                  Start Your Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              ) : (
                <SignInButton />
              )}
              {session && (
                <Link href="/dashboard">
                  <Button variant="outline" size="lg">
                    Go to Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How it Works — horizontal stepper */}
      <section className="py-20 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-center mb-14 tracking-tight">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0">
            {steps.map((step, i) => (
              <div key={step.num} className="flex flex-col items-center text-center px-6 relative">
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-5 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/30 to-primary/10" />
                )}
                <div className="flex items-center justify-center h-10 w-10 rounded-full gradient-warm text-white text-sm font-bold mb-4 relative z-10">
                  {step.num}
                </div>
                <h3 className="font-display font-semibold text-base mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 AI Agents — left accent cards */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold mb-3 tracking-tight">
              6 AI Agents Working For You
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Each agent specializes in a different aspect of your learning journey.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div
                key={agent.name}
                className={`group bg-background border border-border rounded-2xl p-6 border-l-4 ${agent.color} transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
              >
                <agent.icon className="h-7 w-7 mb-3 text-foreground/70" />
                <h3 className="font-display font-semibold mb-1">{agent.name}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{agent.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features — alternating rows with check icons */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold mb-3 tracking-tight">
              Everything You Need
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              "Personalized 4-week roadmap",
              "100% free YouTube & GitHub resources",
              "Weekly hands-on projects",
              "Streak tracking & content gating",
              "AI-verified progress checks",
              "Job readiness scoring",
            ].map((feature, i) => (
              <div
                key={feature}
                className={`flex items-center gap-3 p-4 rounded-xl ${
                  i % 2 === 0 ? "bg-secondary/50" : "bg-background border border-border"
                }`}
              >
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-success/10 shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>
                <span className="text-sm font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 gradient-warm-subtle">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl font-bold mb-4 tracking-tight">
            Ready to Start?
          </h2>
          <p className="text-muted-foreground mb-8">
            Take a 2-minute quiz and get your personalized learning roadmap today.
          </p>
          {session ? (
            <Button size="lg" onClick={() => router.push("/quiz")}>
              Take the Quiz Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          ) : (
            <SignInButton />
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          Asiya &mdash; AI-Powered Student Skill Development Platform
        </div>
      </footer>
    </div>
  );
}
