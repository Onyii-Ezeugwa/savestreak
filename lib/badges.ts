export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
}

export interface StreakBadgeDefinition extends BadgeDefinition {
  weeks: number;
}

export const TOPIC_TRACKS = [
  { topic: "beginner", id: "topic-beginner", name: "Beginner track" },
  { topic: "food", id: "topic-food", name: "Food track" },
  { topic: "transport", id: "topic-transport", name: "Getting around" },
  { topic: "school", id: "topic-school", name: "School costs" },
  { topic: "entertainment", id: "topic-entertainment", name: "Fun on purpose" },
  { topic: "shopping", id: "topic-shopping", name: "Pause before buying" },
  { topic: "goals", id: "topic-goals", name: "Pay the goal first" },
] as const;

const LEARNING_BADGES: BadgeDefinition[] = [
  {
    id: "quiz-pass",
    name: "Quiz passed",
    description: "Passed a lesson quiz.",
  },
  ...TOPIC_TRACKS.map((track) => ({
    id: track.id,
    name: track.name,
    description: `Finished every ${track.topic} lesson.`,
  })),
];

const MILESTONE_BADGES: BadgeDefinition[] = [
  {
    id: "first-goal",
    name: "First goal",
    description: "Created a first savings goal.",
  },
  {
    id: "halfway",
    name: "Halfway there",
    description: "Reached 50% of a savings goal.",
  },
  {
    id: "goal-complete",
    name: "Goal complete",
    description: "Finished a savings goal.",
  },
  {
    id: "first-lesson",
    name: "First lesson",
    description: "Read a first financial lesson.",
  },
];

export const STREAK_BADGES: StreakBadgeDefinition[] = [
  {
    id: "streak-1",
    name: "First rise",
    description: "Savings went up for a full week.",
    weeks: 1,
  },
  {
    id: "streak-2",
    name: "Back to back",
    description: "Savings went up two weeks in a row.",
    weeks: 2,
  },
  {
    id: "streak-4",
    name: "Month of more",
    description: "Savings went up for four weeks in a row.",
    weeks: 4,
  },
  {
    id: "streak-8",
    name: "Long burn",
    description: "Savings went up for eight weeks in a row.",
    weeks: 8,
  },
  {
    id: "streak-12",
    name: "Season saved",
    description: "Savings went up for twelve weeks in a row.",
    weeks: 12,
  },
  {
    id: "streak-26",
    name: "Half-year habit",
    description: "Savings went up for twenty-six weeks in a row.",
    weeks: 26,
  },
  {
    id: "streak-52",
    name: "Year of saving",
    description: "Savings went up for a full year.",
    weeks: 52,
  },
];

export const BADGES: BadgeDefinition[] = [
  ...MILESTONE_BADGES,
  ...LEARNING_BADGES,
  ...STREAK_BADGES,
];

export const LEARNING_BADGE_IDS = new Set<string>([
  "first-lesson",
  ...LEARNING_BADGES.map((badge) => badge.id),
]);

export function badgeById(id: string) {
  return BADGES.find((badge) => badge.id === id) ?? null;
}

export function streakBadgeById(id: string) {
  return STREAK_BADGES.find((badge) => badge.id === id) ?? null;
}

export function howToEarn(id: string) {
  if (id === "first-goal") {
    return "Create a savings goal.";
  }
  if (id === "halfway") {
    return "Reach halfway on a savings goal.";
  }
  if (id === "goal-complete") {
    return "Finish a savings goal.";
  }
  if (id === "first-lesson") {
    return "Read a financial lesson.";
  }
  if (id === "quiz-pass") {
    return "Pass a lesson quiz.";
  }
  if (id.startsWith("topic-")) {
    return "Finish every lesson in that topic.";
  }
  const medal = streakBadgeById(id);
  if (medal) {
    const weeks = medal.weeks === 1 ? "1 week" : `${medal.weeks} weeks`;
    return `Raise your savings for ${weeks} in a row.`;
  }
  return "Keep saving and learning.";
}
