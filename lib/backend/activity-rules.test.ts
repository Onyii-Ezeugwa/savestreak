import assert from "node:assert/strict";
import test from "node:test";
import {
  anonymousName,
  challengeReminderDue,
  defaultReminderPreference,
  enabledChannels,
  goalReminderDue,
  hideMoney,
  rankBoard,
  streakReminderDue,
  topicProgress,
} from "./activity-rules";

test("tied streaks share a rank and the next rank skips", () => {
  const ranked = rankBoard(
    [
      { displayName: "Ada L.", currentStreak: 3, badgeCount: 1, challengeCount: 0 },
      { displayName: "Bea M.", currentStreak: 3, badgeCount: 4, challengeCount: 2 },
      { displayName: "Cal N.", currentStreak: 1, badgeCount: 9, challengeCount: 1 },
    ],
    "streak",
  );
  assert.deepEqual(
    ranked.map((row) => [row.displayName, row.rank]),
    [
      ["Ada L.", 1],
      ["Bea M.", 1],
      ["Cal N.", 3],
    ],
  );
});

test("badge sort uses badge counts and never needs dollar fields", () => {
  const ranked = rankBoard(
    [
      { displayName: "Ada L.", currentStreak: 9, badgeCount: 1, challengeCount: 0 },
      { displayName: "Bea M.", currentStreak: 1, badgeCount: 4, challengeCount: 0 },
    ],
    "badges",
  );
  assert.equal(ranked[0]?.displayName, "Bea M.");
  assert.equal(ranked[0]?.rank, 1);
  assert.equal("balance" in (ranked[0] ?? {}), false);
});

test("a streak reminder is due on the last three days when this week has not risen", () => {
  assert.equal(
    streakReminderDue({
      currentStreak: 2,
      weekIncreased: false,
      today: "2026-11-20",
    }),
    true,
  );
  assert.equal(
    streakReminderDue({
      currentStreak: 2,
      weekIncreased: true,
      today: "2026-11-20",
    }),
    false,
  );
  assert.equal(
    streakReminderDue({
      currentStreak: 2,
      weekIncreased: false,
      today: "2026-11-17",
    }),
    false,
  );
});

test("goal reminders cover a late pace and a close target date", () => {
  assert.equal(
    goalReminderDue({ pace: "behind", targetDate: "2026-12-20", today: "2026-11-20" }),
    true,
  );
  assert.equal(
    goalReminderDue({ pace: "on_track", targetDate: "2026-11-25", today: "2026-11-20" }),
    true,
  );
  assert.equal(
    goalReminderDue({ pace: "complete", targetDate: "2026-11-21", today: "2026-11-20" }),
    false,
  );
});

test("challenge reminders fire the day before the week ends", () => {
  assert.equal(
    challengeReminderDue({ status: "active", weekEnd: "2026-11-22", today: "2026-11-21" }),
    true,
  );
  assert.equal(
    challengeReminderDue({ status: "completed", weekEnd: "2026-11-22", today: "2026-11-21" }),
    false,
  );
});

test("turned-off reminder types produce no channels", () => {
  const prefs = {
    ...defaultReminderPreference("user"),
    streakInApp: false,
    streakEmail: false,
    goalEmail: false,
  };
  assert.deepEqual(enabledChannels(prefs, "streak"), []);
  assert.deepEqual(enabledChannels(prefs, "goal"), ["in_app"]);
});

test("shared goal names lose dollar amounts", () => {
  assert.equal(hideMoney("Laptop fund $500"), "Laptop fund");
  assert.equal(hideMoney("$20.50"), "Savings goal");
});

test("anonymous names stay stable and topic progress counts passes", () => {
  assert.equal(anonymousName("student-1"), anonymousName("student-1"));
  assert.notEqual(anonymousName("student-1"), anonymousName("student-2"));
  const progress = topicProgress(
    [
      { id: "a", topics: ["food"] },
      { id: "b", topics: ["food", "beginner"] },
    ],
    new Set(["a"]),
  );
  assert.deepEqual(
    progress.find((topic) => topic.topic === "food"),
    { topic: "food", completed: 1, available: 2 },
  );
});
