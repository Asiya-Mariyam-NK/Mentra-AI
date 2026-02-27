"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Flame, Calendar, TrendingUp, Loader2 } from "lucide-react";

interface StreakData {
  currentStreak: number;
  totalDays: number;
  streakDates: { date: string; count: number }[];
}

interface DashboardStats {
  totalResources: number;
  completedResources: number;
  overallProgress: number;
  currentStreak: number;
}

export default function ProgressPage() {
  const { status } = useSession();
  const router = useRouter();
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
    if (status === "authenticated") {
      Promise.all([
        fetch("/api/progress/streak").then((r) => r.json()),
        fetch("/api/dashboard").then((r) => r.json()),
      ])
        .then(([streakData, dashData]) => {
          setStreak(streakData);
          if (dashData.stats) setStats(dashData.stats);
        })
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

  // Generate contribution calendar (last 12 weeks)
  const calendarWeeks: { date: string; count: number }[][] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let week = 0; week < 12; week++) {
    const weekDays: { date: string; count: number }[] = [];
    for (let day = 0; day < 7; day++) {
      const d = new Date(today);
      d.setDate(d.getDate() - (11 - week) * 7 - (6 - day));
      const dateStr = d.toISOString().split("T")[0];
      const streakEntry = streak?.streakDates.find(
        (s) => s.date === dateStr
      );
      weekDays.push({ date: dateStr, count: streakEntry?.count || 0 });
    }
    calendarWeeks.push(weekDays);
  }

  function getIntensity(count: number): string {
    if (count === 0) return "bg-secondary";
    if (count <= 2) return "bg-primary/20";
    if (count <= 5) return "bg-primary/50";
    return "bg-primary";
  }

  const currentStreak = streak?.currentStreak ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-8 tracking-tight">
        Your Progress
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-streak/20 to-streak/5">
              <Flame className="h-6 w-6 text-streak" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className={`text-2xl font-bold font-display ${currentStreak >= 7 ? "text-gradient-warm" : ""}`}>
                {currentStreak >= 7 && "🔥 "}{currentStreak} days
              </p>
            </div>
          </CardContent>
        </Card>
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5">
              <Calendar className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Days</p>
              <p className="text-2xl font-bold font-display">
                {streak?.totalDays ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card variant="stat">
          <CardContent className="flex items-center gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-success/20 to-success/5">
              <TrendingUp className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overall Progress</p>
              <p className="text-2xl font-bold font-display">
                {stats?.overallProgress ?? 0}%
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contribution Calendar */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="font-display">Activity Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="flex gap-1 min-w-fit">
              {calendarWeeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      className={`w-3.5 h-3.5 rounded ${getIntensity(day.count)}`}
                      title={`${day.date}: ${day.count} activities`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="w-3.5 h-3.5 rounded bg-secondary" />
              <div className="w-3.5 h-3.5 rounded bg-primary/20" />
              <div className="w-3.5 h-3.5 rounded bg-primary/50" />
              <div className="w-3.5 h-3.5 rounded bg-primary" />
              <span>More</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Progress */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Completion Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ProgressBar
                value={stats.overallProgress}
                size="lg"
                showLabel
              />
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {stats.completedResources} of {stats.totalResources}{" "}
                  resources completed
                </span>
                <span className="font-medium">
                  {stats.totalResources - stats.completedResources} remaining
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
