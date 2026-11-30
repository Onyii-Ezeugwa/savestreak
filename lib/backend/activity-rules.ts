import type { ReminderPreferenceRecord, ReminderType } from "./community-types";
import { addIsoDays, mondayOf } from "./week";

export type BoardMetric = "streak" | "badges" | "challenges";

export interface RankableRow {
  displayName: string;
  currentStreak: number;
  badgeCount: number;
  challengeCount: number;
  isYou?: boolean;
}

export const ENCOURAGEMENTS = [
  { id: "keep-going", text: "Keep going. Your streak is worth it." },
  { id: "proud", text: "Proud of you for showing up this week." },
  { id: "together", text: "We can do this week together." },
  { id: "one-more", text: "One more week. You have got this." },
  { id: "showing-up", text: "Showing up is the habit. Nice work." },
] as const;

const ADJECTIVES = ["Quiet", "Bright", "Steady", "Kind", "Bold", "Calm"];
const NOUNS = ["Oak", "Finch", "River", "Lantern", "Maple", "Pebble"];

export function encouragementById(id: string) {
  return ENCOURAGEMENTS.find((item) => item.id === id) ?? null;
}

export function metricValue(row: RankableRow, metric: BoardMetric) {
  if (metric === "badges") {
    return row.badgeCount;
  }
  if (metric === "challenges") {
    return row.challengeCount;
  }
  return row.currentStreak;
}

/** Ties share a rank. The next distinct value skips ahead. */
export function rankBoard<T extends RankableRow>(rows: T[], metric: BoardMetric) {
  const sorted = [...rows].sort((a, b) => {
    const diff = metricValue(b, metric) - metricValue(a, metric);
    if (diff !== 0) {
      return diff;
    }
    return a.displayName.localeCompare(b.displayName);
  });
  let lastValue: number | null = null;
  let lastRank = 0;
  return sorted.map((row, index) => {
    const value = metricValue(row, metric);
    const rank = lastValue === value ? lastRank : index + 1;
    lastValue = value;
    lastRank = rank;
    return { ...row, rank };
  });
}

export function publicName(firstName: string, lastName: string) {
  const first = firstName.trim();
  const initial = lastName.trim().charAt(0).toUpperCase();
  return initial ? `${first} ${initial}.` : first || "Student";
}

export function anonymousName(userId: string) {
  let hash = 0;
  for (const char of userId) {
    hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  }
  const adjective = ADJECTIVES[hash % ADJECTIVES.length] ?? "Quiet";
  const noun = NOUNS[(hash >>> 8) % NOUNS.length] ?? "Oak";
  return `${adjective} ${noun} ${(hash % 90) + 10}`;
}

export function hideMoney(text: string) {
  const cleaned = text
    .replace(/\$\s?\d[\d,]*(?:\.\d+)?/g, "")
    .replace(/\b\d[\d,]*(?:\.\d+)?\s*(?:dollars|usd)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.])/g, "$1")
    .trim();
  return cleaned || "Savings goal";
}

export function campusKey(schoolName: string) {
  return schoolName.trim().toLowerCase();
}

export function cityKey(city: string, state: string) {
  if (!city.trim()) {
    return "";
  }
  return `${city.trim().toLowerCase()}|${state.trim().toLowerCase()}`;
}

export function countryKey(country: string) {
  return country.trim().toLowerCase();
}

export function streakReminderDue(input: {
  currentStreak: number;
  weekIncreased: boolean;
  today: string;
}) {
  if (input.currentStreak <= 0 || input.weekIncreased) {
    return false;
  }
  const weekEnd = addIsoDays(mondayOf(input.today), 6);
  const warnFrom = addIsoDays(weekEnd, -2);
  return input.today >= warnFrom && input.today <= weekEnd;
}

export function goalReminderDue(input: {
  pace: "complete" | "on_track" | "behind";
  targetDate: string;
  today: string;
}) {
  if (input.pace === "complete") {
    return false;
  }
  if (input.pace === "behind") {
    return true;
  }
  return input.targetDate >= input.today && input.targetDate <= addIsoDays(input.today, 7);
}

export function challengeReminderDue(input: {
  status: string;
  weekEnd: string;
  today: string;
}) {
  if (input.status !== "active") {
    return false;
  }
  const warnFrom = addIsoDays(input.weekEnd, -1);
  return input.today >= warnFrom && input.today <= input.weekEnd;
}

export function defaultReminderPreference(userId: string): ReminderPreferenceRecord {
  return {
    userId,
    streakInApp: true,
    streakEmail: true,
    goalInApp: true,
    goalEmail: true,
    challengeInApp: true,
    challengeEmail: true,
  };
}

export function enabledChannels(
  prefs: ReminderPreferenceRecord,
  type: ReminderType,
): Array<"in_app" | "email"> {
  const selected =
    type === "streak"
      ? [prefs.streakInApp, prefs.streakEmail]
      : type === "goal"
        ? [prefs.goalInApp, prefs.goalEmail]
        : [prefs.challengeInApp, prefs.challengeEmail];
  const channels: Array<"in_app" | "email"> = [];
  if (selected[0]) {
    channels.push("in_app");
  }
  if (selected[1]) {
    channels.push("email");
  }
  return channels;
}

export function topicProgress(
  lessons: Array<{ id: string; topics: string[] }>,
  passedIds: Set<string>,
) {
  const topics = [...new Set(lessons.flatMap((lesson) => lesson.topics))].sort();
  return topics.map((topic) => {
    const available = lessons.filter((lesson) => lesson.topics.includes(topic));
    const completed = available.filter((lesson) => passedIds.has(lesson.id)).length;
    return { topic, completed, available: available.length };
  });
}

export function percentScore(score: number, total: number) {
  if (total <= 0) {
    return 0;
  }
  return Math.round((score / total) * 100);
}
