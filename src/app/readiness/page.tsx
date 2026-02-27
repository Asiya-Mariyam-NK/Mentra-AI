"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  Target,
  Loader2,
  RefreshCw,
  Briefcase,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

interface SkillBreakdown {
  skill: string;
  score: number;
  status: "strong" | "developing" | "gap";
}

interface GapItem {
  skill: string;
  importance: "critical" | "important" | "nice_to_have";
  suggestion: string;
}

interface MatchedJob {
  title: string;
  company: string;
  matchPercentage: number;
  platform: string;
}

interface ReadinessData {
  overallScore: number;
  skillBreakdown: SkillBreakdown[];
  gapAnalysis: GapItem[];
  matchedJobs: MatchedJob[];
  summary: string;
}

function getGaugeColor(score: number): string {
  if (score >= 70) return "text-success";
  if (score >= 40) return "text-primary";
  return "text-destructive";
}

function getSkillBarGradient(status: "strong" | "developing" | "gap"): string {
  if (status === "strong") return "bg-gradient-to-r from-success to-accent";
  if (status === "developing") return "bg-gradient-to-r from-primary to-streak";
  return "bg-gradient-to-r from-destructive to-primary";
}

function getGapBorderColor(importance: string): string {
  if (importance === "critical") return "border-l-destructive";
  if (importance === "important") return "border-l-primary";
  return "border-l-border";
}

function getJobBorderColor(match: number): string {
  if (match >= 70) return "border-l-success";
  if (match >= 40) return "border-l-primary";
  return "border-l-destructive";
}

export default function ReadinessPage() {
  const { status } = useSession();
  const router = useRouter();
  const [readiness, setReadiness] = useState<ReadinessData | null>(null);
  const [pathId, setPathId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/dashboard")
        .then((r) => r.json())
        .then((data) => {
          if (data.path?.id) {
            setPathId(data.path.id);
          }
          return fetch("/api/readiness");
        })
        .then((r) => r.json())
        .then((data) => {
          if (data.score) setReadiness(data.score);
        })
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  async function refreshScore() {
    if (!pathId) return;
    setRefreshing(true);
    try {
      const res = await fetch("/api/readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learningPathId: pathId }),
      });
      const data = await res.json();
      if (data.overallScore !== undefined) {
        setReadiness(data);
      }
    } finally {
      setRefreshing(false);
    }
  }

  if (loading || status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const importanceBadge = {
    critical: "destructive" as const,
    important: "warning" as const,
    nice_to_have: "outline" as const,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Job Readiness
          </h1>
          <p className="text-muted-foreground mt-1">
            See how you stack up against market demands
          </p>
        </div>
        <Button
          variant="outline"
          onClick={refreshScore}
          disabled={refreshing || !pathId}
        >
          {refreshing ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          {readiness ? "Refresh Score" : "Calculate Score"}
        </Button>
      </div>

      {!readiness ? (
        <Card className="text-center py-12">
          <CardContent>
            <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold mb-2">
              No Readiness Score Yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Click &quot;Calculate Score&quot; to see how ready you are for the job market.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Score Gauge */}
          <Card className="mb-6">
            <CardContent className="flex flex-col items-center py-8">
              <div className="relative w-36 h-36 mb-4">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <defs>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-secondary"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${readiness.overallScore * 2.64} 264`}
                    strokeDashoffset="0"
                    transform="rotate(-90 50 50)"
                    filter="url(#glow)"
                    className={`${getGaugeColor(readiness.overallScore)} transition-all duration-1000`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display text-3xl font-bold">
                    {Math.round(readiness.overallScore)}%
                  </span>
                </div>
              </div>
              <p className="font-display text-lg font-medium">Job Readiness Score</p>
              <p className="text-sm text-muted-foreground text-center max-w-md mt-2">
                {readiness.summary}
              </p>
            </CardContent>
          </Card>

          {/* Skill Breakdown */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Skill Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {readiness.skillBreakdown.map((skill) => (
                  <div key={skill.skill}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium">
                        {skill.skill}
                      </span>
                      <span className="text-sm font-semibold">
                        {skill.score}%
                      </span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${getSkillBarGradient(skill.status)}`}
                        style={{ width: `${skill.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Gap Analysis */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Gap Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {readiness.gapAnalysis.map((gap) => (
                  <div
                    key={gap.skill}
                    className={`flex items-start gap-3 p-3 rounded-xl bg-secondary/50 border-l-4 ${getGapBorderColor(gap.importance)}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">
                          {gap.skill}
                        </span>
                        <Badge variant={importanceBadge[gap.importance]}>
                          {gap.importance.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {gap.suggestion}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Matched Jobs */}
          <Card>
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Matched Jobs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {readiness.matchedJobs.map((job, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-xl border border-border border-l-4 ${getJobBorderColor(job.matchPercentage)}`}
                  >
                    <div>
                      <h3 className="font-medium text-sm">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {job.company} &middot; {job.platform}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold ${
                          job.matchPercentage >= 70
                            ? "text-success"
                            : job.matchPercentage >= 40
                            ? "text-primary"
                            : "text-destructive"
                        }`}
                      >
                        {job.matchPercentage}% match
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
