import { badgeById, LEARNING_BADGE_IDS, TOPIC_TRACKS } from "@/lib/badges";
import { LESSONS } from "./lessons-catalog";
import type { DataStore } from "./store";
import { percentScore, topicProgress } from "./activity-rules";
import type { UserRecord } from "./types";

const TOPIC_LABELS: Record<string, string> = {
  beginner: "Beginner",
  food: "Food",
  transport: "Transport",
  school: "School",
  entertainment: "Fun",
  shopping: "Shopping",
  goals: "Goals",
};

function topicLabel(topic: string) {
  return TOPIC_LABELS[topic] ?? topic;
}

export async function awardLearningBadges(store: DataStore, userId: string) {
  const [attempts, reads, existing] = await Promise.all([
    store.listUserQuizAttempts(userId),
    store.listLessonReads(userId),
    store.listUserBadges(userId),
  ]);
  const earned = new Set(existing.map((badge) => badge.badgeId));
  const passed = new Set(
    attempts
      .filter((attempt) => attempt.passed)
      .flatMap((attempt) => [attempt.lessonId, attempt.quizId]),
  );
  const wanted: string[] = [];
  if (reads.length > 0) {
    wanted.push("first-lesson");
  }
  if (passed.size > 0) {
    wanted.push("quiz-pass");
  }
  for (const track of TOPIC_TRACKS) {
    const lessons = LESSONS.filter((lesson) => lesson.topics.includes(track.topic));
    if (lessons.length > 0 && lessons.every((lesson) => passed.has(lesson.id))) {
      wanted.push(track.id);
    }
  }
  const now = new Date().toISOString();
  for (const badgeId of wanted) {
    if (earned.has(badgeId) || !badgeById(badgeId)) {
      continue;
    }
    await store.awardBadge({ userId, badgeId, earnedAt: now });
  }
}

export async function readLearningProgress(store: DataStore, user: UserRecord) {
  await awardLearningBadges(store, user.id);
  const [attempts, reads, badges, expenses, statements, storedLessons] = await Promise.all([
    store.listUserQuizAttempts(user.id),
    store.listLessonReads(user.id),
    store.listUserBadges(user.id),
    store.listExpenses(user.id),
    store.listStatementTransactions(user.id),
    store.listLessons(),
  ]);

  const titles = new Map<string, { title: string; topics: string[] }>(
    LESSONS.map((lesson) => [lesson.id, { title: lesson.title, topics: lesson.topics }]),
  );
  for (const lesson of storedLessons) {
    titles.set(lesson.id, { title: lesson.title, topics: lesson.topics });
  }

  const passedByLesson = new Map<string, { createdAt: string; percent: number }>();
  const attempted = new Set<string>();
  const passedCatalog = new Set<string>();
  const chronological = [...attempts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const attempt of chronological) {
    attempted.add(attempt.lessonId);
    if (!attempt.passed) {
      continue;
    }
    if (titles.has(attempt.quizId)) {
      passedCatalog.add(attempt.quizId);
    }
    if (LESSONS.some((lesson) => lesson.id === attempt.lessonId)) {
      passedCatalog.add(attempt.lessonId);
    }
    if (passedByLesson.has(attempt.lessonId)) {
      continue;
    }
    passedByLesson.set(attempt.lessonId, {
      createdAt: attempt.createdAt,
      percent: percentScore(attempt.score, attempt.total),
    });
  }

  const catalog = LESSONS.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    topics: lesson.topics,
  }));

  const completed = [...passedByLesson.entries()]
    .map(([id, pass]) => {
      const lesson = titles.get(id);
      return {
        id,
        title: lesson?.title ?? "Lesson",
        topics: (lesson?.topics ?? []).map(topicLabel),
        completedAt: pass.createdAt,
        scorePercent: pass.percent,
        href: `/lessons/${id}`,
      };
    })
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  const inProgressIds = new Set<string>([
    ...reads.map((read) => read.lessonId),
    ...attempted,
  ]);
  const inProgress = [...inProgressIds]
    .filter((id) => !passedByLesson.has(id) && titles.has(id))
    .map((id) => ({
      id,
      title: titles.get(id)?.title ?? "Lesson",
      href: `/lessons/${id}`,
      quizHref: `/lessons/${id}#quiz`,
    }));

  const topics = topicProgress(catalog, passedCatalog).map((topic) => ({
    ...topic,
    label: topicLabel(topic.topic),
  }));

  const learningBadges = badges
    .filter((badge) => LEARNING_BADGE_IDS.has(badge.badgeId))
    .map((badge) => {
      const definition = badgeById(badge.badgeId);
      return definition
        ? { id: definition.id, name: definition.name, description: definition.description, earnedAt: badge.earnedAt }
        : null;
    })
    .filter((badge) => badge !== null)
    .sort((a, b) => b.earnedAt.localeCompare(a.earnedAt));

  const spending = new Map<string, number>();
  for (const row of [...expenses, ...statements]) {
    spending.set(row.category, (spending.get(row.category) ?? 0) + row.amountCents);
  }
  const rankedTopics = [...spending.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category);
  const recommended =
    catalog.find(
      (lesson) =>
        !passedCatalog.has(lesson.id) &&
        lesson.topics.some((topic) => rankedTopics.includes(topic)),
    ) ??
    catalog.find((lesson) => lesson.topics.includes("beginner")) ??
    catalog[0];

  return {
    started: completed.length > 0 || inProgress.length > 0,
    completed,
    inProgress,
    topics,
    badges: learningBadges,
    recommended: recommended
      ? {
          id: recommended.id,
          title: recommended.title,
          href: `/lessons/${recommended.id}`,
        }
      : null,
  };
}
