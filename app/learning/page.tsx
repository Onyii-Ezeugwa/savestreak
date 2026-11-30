"use client";

import { BackLink } from "@/components/BackLink";
import { Button } from "@/components/Button";
import { HexBadge } from "@/components/HexBadge";
import { PageFooterNav } from "@/components/PageFooterNav";
import { useAuth } from "@/components/AuthProvider";
import { apiRequest, type ApiErrorPayload } from "@/lib/api";
import { formatDisplayDate } from "@/lib/dates";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface LearningPayload {
  started: boolean;
  completed: Array<{
    id: string;
    title: string;
    topics: string[];
    completedAt: string;
    scorePercent: number;
    href: string;
  }>;
  inProgress: Array<{ id: string; title: string; href: string; quizHref: string }>;
  topics: Array<{ topic: string; label: string; completed: number; available: number }>;
  badges: Array<{ id: string; name: string; description: string; earnedAt: string }>;
  recommended: { id: string; title: string; href: string } | null;
}

export default function LearningPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [payload, setPayload] = useState<LearningPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user || user.status !== "active") {
      return;
    }
    let active = true;
    apiRequest<LearningPayload>("/learning")
      .then((next) => {
        if (active) {
          setPayload(next);
        }
      })
      .catch((caught: ApiErrorPayload) => {
        if (active) {
          setError(caught.error);
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <section className="page-enter mx-auto max-w-6xl space-y-6 px-5 py-14 sm:px-6 lg:px-8">
      <div className="flex items-start gap-4">
        <BackLink />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">
            Financial learning
          </p>
          <h1 className="mt-2 font-display text-4xl text-ink">Learning progress</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Completed lessons, quiz scores, and the learning badges you have earned.
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-orange">{error}</p> : null}
      {!payload && !error ? <p className="text-sm text-muted">Loading your progress...</p> : null}

      {payload && !payload.started && payload.recommended ? (
        <div className="game-panel rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl text-ink">Start with a recommended lesson</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            You have not started a lesson yet. {payload.recommended.title} is a good first one.
          </p>
          <Button href={payload.recommended.href} className="mt-5">
            Open {payload.recommended.title}
          </Button>
        </div>
      ) : null}

      {payload ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {payload.topics.map((topic) => {
            const width = topic.available === 0 ? 0 : Math.round((topic.completed / topic.available) * 100);
            return (
              <article key={topic.topic} className="rounded-3xl border border-line bg-card p-5">
                <h2 className="font-display text-xl text-ink">{topic.label}</h2>
                <p className="mt-1 text-sm text-muted">
                  {topic.completed} of {topic.available} lessons
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream-dark" aria-hidden="true">
                  <div className="h-full rounded-full bg-teal" style={{ width: `${width}%` }} />
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {payload && payload.badges.length > 0 ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">Learning badges</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {payload.badges.map((badge) => (
              <li key={badge.id} className="flex items-center gap-3">
                <HexBadge aria-label={badge.name}>{badge.name.slice(0, 1)}</HexBadge>
                <div>
                  <p className="font-semibold text-ink">{badge.name}</p>
                  <p className="text-sm text-muted">{badge.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {payload && payload.completed.length > 0 ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">Completed lessons</h2>
          <ul className="mt-4 divide-y divide-line">
            {payload.completed.map((lesson) => (
              <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <Link href={lesson.href} className="font-semibold text-ink hover:text-teal">
                    {lesson.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    Finished {formatDisplayDate(lesson.completedAt.slice(0, 10))} · Quiz {lesson.scorePercent}%
                  </p>
                </div>
                <p className="text-sm font-semibold text-teal">{lesson.topics.join(", ")}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {payload && payload.inProgress.length > 0 ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">Started, not finished</h2>
          <ul className="mt-4 space-y-4">
            {payload.inProgress.map((lesson) => (
              <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-ink">{lesson.title}</p>
                <div className="flex gap-2">
                  <Button href={lesson.href} size="sm" variant="secondary">
                    Continue
                  </Button>
                  <Button href={lesson.quizHref} size="sm">
                    Retake quiz
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <PageFooterNav />
    </section>
  );
}
