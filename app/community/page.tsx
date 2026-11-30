"use client";

import { BackLink } from "@/components/BackLink";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { PageFooterNav } from "@/components/PageFooterNav";
import { useAuth } from "@/components/AuthProvider";
import { apiRequest, type ApiErrorPayload } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Level = "campus" | "city" | "country";

interface CommunityPayload {
  level: Level;
  locationLabel: string;
  needsLocation: boolean;
  optedIn: boolean;
  eligible: boolean;
  anonymous: boolean;
  country: string;
  username: string;
  updatedAt: string | null;
  rankings: Array<{
    displayName: string;
    currentStreak: number;
    badgeCount: number;
    challengeCount: number;
    isYou?: boolean;
    rank: number;
  }>;
  you: {
    displayName: string;
    rank: number;
    currentStreak: number;
    badgeCount: number;
    challengeCount: number;
  } | null;
}

const LEVELS: Array<{ id: Level; label: string }> = [
  { id: "campus", label: "Campus" },
  { id: "city", label: "City" },
  { id: "country", label: "Country" },
];

export default function CommunityPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [level, setLevel] = useState<Level>("campus");
  const [payload, setPayload] = useState<CommunityPayload | null>(null);
  const [country, setCountry] = useState("United States");
  const [username, setUsername] = useState("");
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
    apiRequest<CommunityPayload>(`/community?level=${level}`)
      .then((next) => {
        if (!active) {
          return;
        }
        setPayload(next);
        setCountry(next.country);
        setUsername(next.username);
      })
      .catch((caught: ApiErrorPayload) => {
        if (active) {
          setError(caught.error);
        }
      });
    return () => {
      active = false;
    };
  }, [user, level]);

  async function save(patch: { regionalOptIn?: boolean; country?: string; username?: string }) {
    setError(null);
    try {
      const next = await apiRequest<CommunityPayload>("/community", {
        method: "PATCH",
        body: JSON.stringify({ ...patch, level }),
      });
      setPayload(next);
      setCountry(next.country);
      setUsername(next.username);
    } catch (caught) {
      setError((caught as ApiErrorPayload).error);
    }
  }

  return (
    <section className="page-enter mx-auto max-w-6xl space-y-6 px-5 py-14 sm:px-6 lg:px-8">
      <div className="flex items-start gap-4">
        <BackLink />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Community</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Campus, city, and country</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Regional boards are off until you opt in. They show display names, streaks, and
            achievement counts only. Students under 18 appear after guardian consent, and only
            under an anonymous name.
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-orange">{error}</p> : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard level">
        {LEVELS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={level === option.id}
            onClick={() => setLevel(option.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              level === option.id ? "bg-teal text-white" : "border border-line bg-card text-ink",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {payload ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={payload.optedIn}
              onChange={(event) => save({ regionalOptIn: event.target.checked })}
            />
            Show me on regional leaderboards
          </label>
          {!payload.eligible ? (
            <p className="mt-3 text-sm text-orange">
              Guardian consent has to be approved before you can appear.
            </p>
          ) : null}
          {payload.anonymous ? (
            <p className="mt-3 text-sm text-muted">
              Your row uses an anonymous name, even on your own view.
            </p>
          ) : null}
          <form
            className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              void save({ country, username });
            }}
          >
            <Field label="Username" name="username" value={username} onChange={(event) => setUsername(event.target.value)} />
            <Field label="Country" name="country" value={country} onChange={(event) => setCountry(event.target.value)} />
            <Button type="submit" className="sm:col-span-2 sm:w-fit">
              Save profile
            </Button>
          </form>
        </div>
      ) : null}

      {payload?.needsLocation ? (
        <p className="rounded-3xl border border-line bg-card px-6 py-5 text-sm text-muted">
          Add your {level === "city" ? "city" : "school"} on your profile to open this board.
        </p>
      ) : null}

      {payload?.you ? (
        <p className="rounded-3xl border border-teal/30 bg-teal/5 px-6 py-4 text-sm text-ink">
          Your rank on this board is #{payload.you.rank}, shown as {payload.you.displayName}.
          Streak {payload.you.currentStreak}, badges {payload.you.badgeCount}, challenges{" "}
          {payload.you.challengeCount}.
        </p>
      ) : null}

      {payload && !payload.needsLocation ? (
        <div className="overflow-hidden rounded-3xl border border-line bg-card">
          <p className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
            {payload.locationLabel || "This board"}
          </p>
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
              {payload.rankings.map((row) => (
                <tr key={`${row.rank}-${row.displayName}`} className={row.isYou ? "bg-teal/5" : undefined}>
                  <td className="px-4 py-3 font-semibold">{row.rank}</td>
                  <td className="px-4 py-3">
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
          {payload.rankings.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted">
              No opted-in students on this board yet.
            </p>
          ) : null}
        </div>
      ) : null}
      <PageFooterNav />
    </section>
  );
}
