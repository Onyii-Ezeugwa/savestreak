"use client";

import { BackLink } from "@/components/BackLink";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { PageFooterNav } from "@/components/PageFooterNav";
import { useAuth } from "@/components/AuthProvider";
import { apiRequest, type ApiErrorPayload } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

interface PartnerCard {
  partnershipId: string;
  displayName: string;
  username: string;
}

interface ActivePartner extends PartnerCard {
  streak: number;
  goals: Array<{ name: string; progress: number }>;
  badges: Array<{ id: string; name: string }>;
  messages: Array<{ id: string; fromYou: boolean; text: string; createdAt: string }>;
}

interface PartnersPayload {
  username: string;
  presets: Array<{ id: string; text: string }>;
  incoming: PartnerCard[];
  outgoing: PartnerCard[];
  partners: ActivePartner[];
}

export default function PartnersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [payload, setPayload] = useState<PartnersPayload | null>(null);
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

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
    apiRequest<PartnersPayload>("/partners")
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

  async function sendRequest(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setFieldError(undefined);
    try {
      const next = await apiRequest<PartnersPayload>("/partners", {
        method: "POST",
        body: JSON.stringify({ username }),
      });
      setPayload(next);
      setUsername("");
    } catch (caught) {
      const payloadError = caught as ApiErrorPayload;
      setError(payloadError.error);
      setFieldError(payloadError.fieldErrors?.username);
    } finally {
      setBusy(false);
    }
  }

  async function act(id: string, action: string, preset?: string) {
    setError(null);
    try {
      const next = await apiRequest<PartnersPayload>(`/partners/${id}`, {
        method: "POST",
        body: JSON.stringify({ action, preset }),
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
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">
            Savings partners
          </p>
          <h1 className="mt-2 font-display text-4xl text-ink">Encourage each other</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Partners see streaks, goal progress, and badges. Dollar amounts, balances, and
            transactions stay private until a request is accepted, and either of you can end it.
          </p>
          {payload ? (
            <p className="mt-2 text-sm font-semibold text-ink">Your username: {payload.username}</p>
          ) : null}
          {user?.ageGroup === "minor" && user.status !== "active" ? (
            <p className="mt-2 text-sm text-orange">
              Students under 18 can send a partner request only after guardian consent is approved.
            </p>
          ) : null}
        </div>
      </div>

      {error ? <p className="text-sm text-orange">{error}</p> : null}

      <form onSubmit={sendRequest} className="rounded-3xl border border-line bg-card p-6">
        <Field
          label="Partner username"
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          error={fieldError}
          hint="Nothing is shared until they accept."
        />
        <Button type="submit" className="mt-4" disabled={busy}>
          Send request
        </Button>
      </form>

      {payload && payload.incoming.length > 0 ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">Requests for you</h2>
          <ul className="mt-4 space-y-3">
            {payload.incoming.map((request) => (
              <li key={request.partnershipId} className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink">
                  <span className="font-semibold">{request.displayName}</span>
                  <span className="text-muted"> @{request.username}</span>
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => act(request.partnershipId, "accept")}>
                    Accept
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => act(request.partnershipId, "decline")}>
                    Decline
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {payload && payload.outgoing.length > 0 ? (
        <div className="rounded-3xl border border-line bg-card p-6">
          <h2 className="font-display text-2xl text-ink">Waiting on them</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {payload.outgoing.map((request) => (
              <li key={request.partnershipId}>
                {request.displayName} (@{request.username}) has not answered yet.
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {payload?.partners.map((partner) => (
        <article key={partner.partnershipId} className="rounded-3xl border border-line bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-ink">{partner.displayName}</h2>
              <p className="text-sm text-muted">@{partner.username}</p>
            </div>
            <p className="rounded-full bg-teal/10 px-3 py-1 text-sm font-semibold text-teal">
              {partner.streak} week streak
            </p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Goal progress</h3>
              {partner.goals.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No goals yet.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {partner.goals.map((goal) => (
                    <li key={goal.name} className="text-sm text-ink">
                      {goal.name} · {goal.progress}%
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Badges</h3>
              {partner.badges.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No badges yet.</p>
              ) : (
                <p className="mt-2 text-sm text-ink">{partner.badges.map((badge) => badge.name).join(", ")}</p>
              )}
            </div>
          </div>
          <ul className="mt-5 space-y-2">
            {partner.messages.map((message) => (
              <li key={message.id} className="rounded-2xl bg-cream px-4 py-3 text-sm text-ink">
                <span className="font-semibold">{message.fromYou ? "You" : partner.displayName}: </span>
                {message.text}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {payload.presets.map((preset) => (
              <Button
                key={preset.id}
                size="sm"
                variant="outline"
                onClick={() => act(partner.partnershipId, "encourage", preset.id)}
              >
                {preset.text}
              </Button>
            ))}
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="mt-4"
            onClick={() => act(partner.partnershipId, "end")}
          >
            End partnership
          </Button>
        </article>
      ))}

      <PageFooterNav />
    </section>
  );
}
