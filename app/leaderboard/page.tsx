"use client";

import { BackLink } from "@/components/BackLink";
import { PageFooterNav } from "@/components/PageFooterNav";
import { useAuth } from "@/components/AuthProvider";
import { apiRequest, type ApiErrorPayload } from "@/lib/api";
import { formatDisplayDate } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Sort = "streak" | "badges" | "challenges";

interface LeaderboardPayload {
  sort: Sort;
  showOnFriendLeaderboard: boolean;
  updatedAt: string | null;
  rankings: Array<{
    displayName: string;
    currentStreak: number;
    badgeCount: number;
    challengeCount: number;
    isYou?: boolean;
    rank: number;
  }>;
}

const SORTS: Array<{ id: Sort; label: string }> = [
  { id: "streak", label: "Current streak" },
  { id: "badges", label: "Badges earned" },
  { id: "challenges", label: "Challenges completed" },
];

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sort, setSort] = useState<Sort>("streak");
  const [payload, setPayload] = useState<LeaderboardPayload | null>(null);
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
    apiRequest<LeaderboardPayload>(`/leaderboard?sort=${sort}`)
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
  }, [user, sort]);

  async function toggleVisibility(show: boolean) {
    setError(null);
    try {
      const next = await apiRequest<LeaderboardPayload>("/leaderboard", {
        method: "PATCH",
        body: JSON.stringify({ showOnFriendLeaderboard: show }),
      });
      setPayload(next);
    } catch (caught) {
      setError((caught as ApiErrorPayload).error);
    }
  }

  return (
    <section className="page-enter mx-auto max-w-6xl space-y-6 px-5 py-14 sm:px-6 lg:px-8">
      <div className="flex items-start gap-4">
        <BackLink />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Friends</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Friend leaderboard</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            You and your accepted savings partners. Rankings use display names, streaks, and
            achievement counts. Dollar amounts and balances are never shown. Rankings refresh
            after each weekly streak check.
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-orange">{error}</p> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sort leaderboard">
          {SORTS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSort(option.id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold",
                sort === option.id ? "bg-teal text-white" : "bg-card text-ink border border-line",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        {payload ? (
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={payload.showOnFriendLeaderboard}
              onChange={(event) => toggleVisibility(event.target.checked)}
            />
            Appear on friends&apos; leaderboards
          </label>
        ) : null}
      </div>

      {payload?.updatedAt ? (
        <p className="text-sm text-muted">
          Updated {formatDisplayDate(payload.updatedAt.slice(0, 10))}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-line bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-cream text-xs font-bold uppercase tracking-[0.14em] text-muted">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Streak</th>
              <th className="px-4 py-3">Badges</th>
              <th className="px-4 py-3">Challenges</th>
            </tr>
          </thead>
          <tbody>
            {payload?.rankings.map((row) => (
              <tr key={`${row.rank}-${row.displayName}`} className={row.isYou ? "bg-teal/5" : undefined}>
                <td className="px-4 py-3 font-semibold text-ink">{row.rank}</td>
                <td className="px-4 py-3 text-ink">
                  {row.displayName}
                  {row.isYou ? " (you)" : ""}
                </td>
                <td className="px-4 py-3">{row.currentStreak}</td>
                <td className="px-4 py-3">{row.badgeCount}</td>
                <td className="px-4 py-3">{row.challengeCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {payload && payload.rankings.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted">Accept a savings partner to compare streaks.</p>
        ) : null}
      </div>
      <PageFooterNav />
    </section>
  );
}
