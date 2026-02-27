"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  Flame,
  Target,
  BookOpen,
  Lock,
  Unlock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Trophy,
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  hasPath: boolean;
  path?: {
    id: string;
    title: string;
    description: string;
    careerPaths: string[];
    skillClusters: { name: string; skills: string[]; relevance: string }[];
  };
  weeks?: {
    id: string;
    weekNumber: number;
    title: string;
    description: string;
    priority: string;
    isUnlocked: boolean;
    completionRate: number;
    resources: { id: string; title: string; completed: boolean }[];
  }[];
  stats?: {
    totalResources: number;
    completedResources: number;
    overallProgress: number;
    currentStreak: number;
    readinessScore: number | null;
  };
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/dashboard")
        .then((r) => r.json())
        .then(setData)
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  if (loading || status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data?.hasPath) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">No Learning Path Yet</h2>
        <p className="text-muted-foreground mb-6">
          Take the quiz to get your personalized 4-week roadmap.
        </p>
        <Link href="/quiz">
          <Button size="lg">
            Take the Quiz
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    );
  }

  const { path, weeks, stats } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold mb-2 tracking-tight">
          {path!.title}
        </h1>
        <p className="text-muted-foreground">{path!.description}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {path!.careerPaths.map((cp) => (
            <Badge key={cp} variant="default">
              {cp}
            </Badge>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Progress</p>
              <p className="text-2xl font-bold font-display">{stats!.overallProgress}%</p>
            </div>
          </CardContent>
        </Card>
        <Card
          variant="stat"
          className={stats!.currentStreak >= 7 ? "animate-pulse-glow" : ""}
        >
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-streak/20 to-streak/5">
              <Flame className="h-6 w-6 text-streak" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Streak</p>
              <p className="text-2xl font-bold font-display">
                {stats!.currentStreak} day{stats!.currentStreak !== 1 && "s"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-success/20 to-success/5">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold font-display">
                {stats!.completedResources}/{stats!.totalResources}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5">
              <Target className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Readiness</p>
              <p className="text-2xl font-bold font-display">
                {stats!.readinessScore != null
                  ? `${Math.round(stats!.readinessScore)}%`
                  : "N/A"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Modules — vertical timeline */}
      <h2 className="font-display text-xl font-semibold mb-6 tracking-tight">
        Your 4-Week Roadmap
      </h2>
      <div className="relative">
        {/* Vertical connector line */}
        <div className="absolute left-5 top-6 bottom-6 w-0.5 bg-border hidden sm:block" />

        <div className="space-y-4">
          {weeks!.map((week) => (
            <div key={week.id} className="relative flex gap-4">
              {/* Timeline dot */}
              <div className="hidden sm:flex shrink-0 items-start pt-6">
                <div
                  className={`relative z-10 flex items-center justify-center h-10 w-10 rounded-full text-sm font-bold ${
                    week.isUnlocked
                      ? week.completionRate >= 1
                        ? "gradient-warm text-white"
                        : "bg-primary/10 text-primary border-2 border-primary"
                      : "bg-muted text-muted-foreground border-2 border-border"
                  }`}
                >
                  {week.weekNumber}
                </div>
              </div>

              <Card
                className={`flex-1 transition-all ${
                  !week.isUnlocked
                    ? "bg-muted/30 border-border/30"
                    : ""
                }`}
              >
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="sm:hidden flex items-center justify-center h-7 w-7 rounded-full bg-primary/10 text-primary text-xs font-bold">
                          {week.weekNumber}
                        </span>
                        {week.isUnlocked ? (
                          <Unlock className="hidden sm:block h-5 w-5 text-success" />
                        ) : (
                          <Lock className="hidden sm:block h-5 w-5 text-muted-foreground" />
                        )}
                        <h3 className="font-display font-semibold text-lg">
                          Week {week.weekNumber}: {week.title}
                        </h3>
                        <Badge
                          variant={
                            week.priority === "now"
                              ? "success"
                              : week.priority === "later"
                              ? "warning"
                              : "outline"
                          }
                        >
                          {week.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {week.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span>
                          {week.resources.filter((r) => r.completed).length}/
                          {week.resources.length} resources
                        </span>
                        {!week.isUnlocked && week.weekNumber > 1 && (
                          <span className="text-primary">
                            Complete 80% of Week {week.weekNumber - 1} to unlock
                          </span>
                        )}
                      </div>
                      <ProgressBar
                        value={week.completionRate * 100}
                        size="sm"
                      />
                    </div>
                    <div>
                      {week.isUnlocked ? (
                        <Link href={`/path/${week.id}`}>
                          <Button variant="outline" size="sm">
                            Open
                            <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </Link>
                      ) : (
                        <Button variant="ghost" size="sm" disabled>
                          <Lock className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3 mt-8">
        <Link href="/progress">
          <Button variant="outline">
            <Flame className="h-4 w-4 mr-2" />
            View Progress
          </Button>
        </Link>
        <Link href="/readiness">
          <Button variant="outline">
            <Trophy className="h-4 w-4 mr-2" />
            Check Readiness
          </Button>
        </Link>
      </div>
    </div>
  );
}
