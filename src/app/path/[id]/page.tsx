"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  CheckCircle2,
  Circle,
  Youtube,
  Github,
  FileText,
  Hammer,
  ExternalLink,
  ArrowLeft,
  Loader2,
  Clock,
  PartyPopper,
} from "lucide-react";
import Link from "next/link";

interface Resource {
  id: string;
  title: string;
  url: string;
  type: string;
  description: string;
  estimatedMinutes: number;
  orderIndex: number;
  completed: boolean;
}

interface WeekData {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  priority: string;
  isUnlocked: boolean;
  project: { title: string; description: string; deliverable: string } | null;
  resources: Resource[];
  completionRate: number;
}

const typeIcons: Record<string, typeof Youtube> = {
  youtube: Youtube,
  github: Github,
  article: FileText,
  project: Hammer,
};

const typeBadgeColors: Record<string, string> = {
  youtube: "bg-red-500/10 text-red-600",
  github: "bg-foreground/10 text-foreground",
  article: "bg-blue-500/10 text-blue-600",
  project: "bg-accent/10 text-accent",
};

export default function WeekPathPage() {
  const { id } = useParams();
  const { status } = useSession();
  const router = useRouter();
  const [week, setWeek] = useState<WeekData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/dashboard")
        .then((r) => r.json())
        .then((data) => {
          if (data.weeks) {
            const found = data.weeks.find(
              (w: WeekData) => w.id === id
            );
            setWeek(found || null);
          }
        })
        .finally(() => setLoading(false));
    }
  }, [status, id, router]);

  async function toggleResource(resourceId: string, currentCompleted: boolean) {
    setToggling(resourceId);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceId,
          completed: !currentCompleted,
        }),
      });
      const data = await res.json();

      if (week) {
        const updatedResources = week.resources.map((r) =>
          r.id === resourceId
            ? { ...r, completed: !currentCompleted }
            : r
        );
        const completedCount = updatedResources.filter(
          (r) => r.completed
        ).length;
        setWeek({
          ...week,
          resources: updatedResources,
          completionRate: completedCount / updatedResources.length,
        });

        if (data.unlockedNext) {
          // Could show a toast here
        }
      }
    } finally {
      setToggling(null);
    }
  }

  if (loading || status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!week) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Week not found.</p>
        <Link href="/dashboard">
          <Button variant="outline" className="mt-4">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const completedCount = week.resources.filter((r) => r.completed).length;
  const allDone = completedCount === week.resources.length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Week Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Week {week.weekNumber}: {week.title}
          </h1>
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
        <p className="text-muted-foreground mb-4">{week.description}</p>
        <ProgressBar
          value={week.completionRate * 100}
          size="md"
          showLabel
        />
        <p className="text-sm text-muted-foreground mt-2">
          {completedCount} of {week.resources.length} resources completed
          {week.completionRate >= 0.8 && !allDone && (
            <span className="text-success ml-2 font-medium">
              Next week unlocked!
            </span>
          )}
        </p>
      </div>

      {allDone && (
        <Card variant="highlight" className="mb-6 animate-celebrate">
          <CardContent className="flex items-center gap-3">
            <PartyPopper className="h-6 w-6 text-celebration" />
            <div>
              <p className="font-display font-semibold text-celebration">
                Week Complete!
              </p>
              <p className="text-sm text-muted-foreground">
                Great job finishing all resources for this week.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resources */}
      <div className="space-y-3">
        {week.resources
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((resource) => {
            const Icon = typeIcons[resource.type] || FileText;
            const badgeColor = typeBadgeColors[resource.type] || "bg-muted text-muted-foreground";
            return (
              <Card
                key={resource.id}
                className={`group transition-all duration-200 ${
                  resource.completed
                    ? "bg-success/4 border-success/15"
                    : ""
                }`}
              >
                <CardContent className="flex items-start gap-4">
                  <button
                    onClick={() =>
                      toggleResource(resource.id, resource.completed)
                    }
                    disabled={toggling === resource.id}
                    className="mt-0.5 shrink-0"
                  >
                    {toggling === resource.id ? (
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    ) : resource.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center justify-center h-6 w-6 rounded-md ${badgeColor}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <h3
                        className={`font-medium text-sm truncate ${
                          resource.completed
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {resource.title}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {resource.description}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {resource.estimatedMinutes} min
                      </span>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Open Resource
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Weekly Project */}
      {week.project && (
        <div className="mt-8">
          <h2 className="font-display text-lg font-semibold mb-3">Weekly Project</h2>
          <Card className="accent-line-left">
            <CardContent>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                  <Hammer className="h-4 w-4 text-primary" />
                </div>
                <h3 className="font-display font-semibold">{week.project.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {week.project.description}
              </p>
              <div className="text-sm">
                <span className="font-medium">Deliverable: </span>
                <span className="text-muted-foreground">
                  {week.project.deliverable}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
