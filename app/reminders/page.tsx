"use client";

import { BackLink } from "@/components/BackLink";
import { Button } from "@/components/Button";
import { PageFooterNav } from "@/components/PageFooterNav";
import { useAuth } from "@/components/AuthProvider";
import { apiRequest, type ApiErrorPayload } from "@/lib/api";
import { formatDisplayDate } from "@/lib/dates";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface ReminderPayload {
  preferences: {
    streakInApp: boolean;
    streakEmail: boolean;
    goalInApp: boolean;
    goalEmail: boolean;
    challengeInApp: boolean;
    challengeEmail: boolean;
  };
  reminders: Array<{
    id: string;
    type: string;
    title: string;
    body: string;
    createdAt: string;
    readAt: string | null;
  }>;
}

const GROUPS = [
  {
    title: "Streak at risk",
    detail: "Before the week ends, if this week has not raised your savings.",
    inApp: "streakInApp",
    email: "streakEmail",
  },
  {
    title: "Goals",
    detail: "When a goal falls behind or its date is close.",
    inApp: "goalInApp",
    email: "goalEmail",
  },
  {
    title: "Challenges",
    detail: "When a weekly challenge you joined is about to end.",
    inApp: "challengeInApp",
    email: "challengeEmail",
  },
] as const;

export default function RemindersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [payload, setPayload] = useState<ReminderPayload | null>(null);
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
    apiRequest<ReminderPayload>("/reminders")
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

  async function update(flag: string, value: boolean) {
    if (!payload) {
      return;
    }
    setError(null);
    const nextPrefs = { ...payload.preferences, [flag]: value };
    setPayload({ ...payload, preferences: nextPrefs });
    try {
      const next = await apiRequest<ReminderPayload>("/reminders", {
        method: "PATCH",
        body: JSON.stringify({ [flag]: value }),
      });
      setPayload(next);
    } catch (caught) {
      setError((caught as ApiErrorPayload).error);
    }
  }

  async function markRead(id: string) {
    try {
      const next = await apiRequest<ReminderPayload>(`/reminders/${id}`, { method: "POST" });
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
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Reminders</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Stay with the streak</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Choose in-app, email, or both for each reminder. You get at most one of each type per
            day, and emails never include dollar amounts or account details.
          </p>
        </div>
      </div>

      {error ? <p className="text-sm text-orange">{error}</p> : null}

      {payload ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {GROUPS.map((group) => (
            <article key={group.title} className="rounded-3xl border border-line bg-card p-5">
              <h2 className="font-display text-xl text-ink">{group.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{group.detail}</p>
              <label className="mt-4 flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={payload.preferences[group.inApp]}
                  onChange={(event) => update(group.inApp, event.target.checked)}
                />
                In the app
              </label>
              <label className="mt-2 flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={payload.preferences[group.email]}
                  onChange={(event) => update(group.email, event.target.checked)}
                />
                Email
              </label>
            </article>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">Loading reminders...</p>
      )}

      {payload ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">In-app reminders</h2>
          {payload.reminders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Nothing is waiting. A reminder shows up here when a streak, goal, or challenge needs you.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {payload.reminders.map((reminder) => (
                <li key={reminder.id} className="rounded-2xl bg-cream px-4 py-4">
                  <p className="font-semibold text-ink">{reminder.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{reminder.body}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-teal">
                    {formatDisplayDate(reminder.createdAt.slice(0, 10))}
                    {reminder.readAt ? " · Read" : ""}
                  </p>
                  {!reminder.readAt ? (
                    <Button size="sm" variant="secondary" className="mt-3" onClick={() => markRead(reminder.id)}>
                      Mark read
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
      <PageFooterNav />
    </section>
  );
}
