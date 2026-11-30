import { randomUUID } from "node:crypto";
import { goalPaceStatus, goalProgressPercent } from "@/lib/goal-progress";
import { formatDateInputValue, startOfToday } from "@/lib/dates";
import { challengeById } from "./challenge-library";
import type { ReminderPreferenceRecord, ReminderType } from "./community-types";
import { addIsoDays, mondayOf } from "./week";
import { sendReminderEmail } from "./mail";
import type { DataStore } from "./store";
import {
  challengeReminderDue,
  defaultReminderPreference,
  enabledChannels,
  goalReminderDue,
  streakReminderDue,
} from "./activity-rules";
import { readStreak } from "./streak-service";
import type { UserRecord } from "./types";

const COPY: Record<ReminderType, { title: string; body: string }> = {
  streak: {
    title: "Your savings streak needs this week",
    body: "Your streak can still break before the week ends. Open $aveStreak and raise your savings before Sunday.",
  },
  goal: {
    title: "A savings goal needs attention",
    body: "A savings goal is behind schedule or its date is getting close. Open $aveStreak to check the plan. This note leaves out amounts and account details.",
  },
  challenge: {
    title: "A weekly challenge is ending",
    body: "A weekly challenge you joined is about to end. Open $aveStreak to finish it. This note leaves out amounts and account details.",
  },
};

function today() {
  return formatDateInputValue(startOfToday());
}

async function preference(store: DataStore, userId: string) {
  return (await store.getReminderPreference(userId)) ?? defaultReminderPreference(userId);
}

export async function saveReminderSettings(
  store: DataStore,
  userId: string,
  patch: Partial<Omit<ReminderPreferenceRecord, "userId">>,
) {
  const current = await preference(store, userId);
  const next = { ...current, ...patch, userId };
  return store.saveReminderPreference(next);
}

async function queue(
  store: DataStore,
  user: UserRecord,
  type: ReminderType,
  day: string,
) {
  const prefs = await preference(store, user.id);
  const channels = enabledChannels(prefs, type);
  if (channels.length === 0) {
    return false;
  }
  const existing = await store.findReminder(user.id, type, day);
  if (existing) {
    return false;
  }
  const copy = COPY[type];
  const row = await store.createReminder({
    id: randomUUID(),
    userId: user.id,
    type,
    day,
    channels,
    title: copy.title,
    body: copy.body,
    createdAt: new Date().toISOString(),
    readAt: null,
  });
  if (channels.includes("email")) {
    await sendReminderEmail({
      reminderId: row.id,
      email: user.email,
      title: copy.title,
      body: copy.body,
    });
  }
  return true;
}

export async function deliverReminders(store: DataStore, user: UserRecord) {
  const day = today();
  const streak = await readStreak(store, user.id);
  const weekStart = mondayOf(day);
  const week = streak.history.find((item) => item.weekStart === weekStart);
  let sent = 0;
  if (
    streakReminderDue({
      currentStreak: streak.currentStreak,
      weekIncreased: week?.increased ?? false,
      today: day,
    })
  ) {
    if (await queue(store, user, "streak", day)) {
      sent += 1;
    }
  }

  const [goals, accounts, challenges] = await Promise.all([
    store.listGoals(user.id),
    store.listBankAccounts(user.id),
    store.listChallengeParticipations(user.id),
  ]);
  const goalDue = goals.some((goal) => {
    const linked = goal.linkedAccountId
      ? accounts.find((account) => account.id === goal.linkedAccountId)
      : null;
    const saved = linked != null ? Math.max(0, linked.balanceCents) : goal.currentAmountCents;
    const pace = goalPaceStatus({
      currentAmountCents: saved,
      targetAmountCents: goal.targetAmountCents,
      targetDate: goal.targetDate,
      createdAt: goal.createdAt,
    });
    if (goalProgressPercent(saved, goal.targetAmountCents) >= 100) {
      return false;
    }
    return goalReminderDue({ pace, targetDate: goal.targetDate, today: day });
  });
  if (goalDue && (await queue(store, user, "goal", day))) {
    sent += 1;
  }

  const challengeDue = challenges.some((item) => {
    const known = challengeById(item.challengeId);
    if (!known) {
      return false;
    }
    return challengeReminderDue({
      status: item.status,
      weekEnd: addIsoDays(item.weekStart, 6),
      today: day,
    });
  });
  if (challengeDue && (await queue(store, user, "challenge", day))) {
    sent += 1;
  }
  return sent;
}

export async function readReminders(store: DataStore, user: UserRecord) {
  await deliverReminders(store, user);
  const [prefs, rows] = await Promise.all([
    preference(store, user.id),
    store.listReminders(user.id),
  ]);
  return {
    preferences: prefs,
    reminders: rows
      .filter((row) => row.channels.includes("in_app"))
      .map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        createdAt: row.createdAt,
        readAt: row.readAt,
      })),
  };
}

export async function markReminderRead(store: DataStore, userId: string, id: string) {
  return store.markReminderRead(id, userId, new Date().toISOString());
}
