import { randomUUID } from "node:crypto";
import { badgeById } from "@/lib/badges";
import { goalPaceStatus, goalProgressPercent } from "@/lib/goal-progress";
import type {
  CommunityProfileRecord,
  LeaderboardEntry,
  LeaderboardSnapshotRecord,
  PartnershipRecord,
} from "./community-types";
import { requireActiveAccount } from "./goals-service";
import { mondayOf } from "./week";
import type { DataStore } from "./store";
import {
  anonymousName,
  campusKey,
  cityKey,
  countryKey,
  encouragementById,
  ENCOURAGEMENTS,
  hideMoney,
  publicName,
  rankBoard,
  type BoardMetric,
} from "./activity-rules";
import { ApiError, type UserRecord } from "./types";

const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function requireSocialAccess(user: UserRecord) {
  if (user.ageGroup === "minor" && user.status !== "active") {
    throw new ApiError(
      403,
      "Students under 18 can do this only after a parent or guardian approves the account.",
    );
  }
  requireActiveAccount(user);
}

function suggestUsername(user: UserRecord) {
  const base =
    `${user.firstName}${user.lastName}`.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) ||
    "student";
  return `${base}${user.id.replace(/-/g, "").slice(0, 4)}`.slice(0, 20);
}

export async function ensureCommunityProfile(store: DataStore, user: UserRecord) {
  const existing = await store.getCommunityProfile(user.id);
  if (existing) {
    return existing;
  }
  let username = suggestUsername(user);
  for (let extra = 1; extra <= 9; extra += 1) {
    const taken = await store.findCommunityProfileByUsername(username);
    if (!taken || taken.userId === user.id) {
      break;
    }
    username = `${suggestUsername(user).slice(0, 16)}${extra}`.slice(0, 20);
  }
  return store.saveCommunityProfile({
    userId: user.id,
    username,
    country: "United States",
    showOnFriendLeaderboard: true,
    regionalOptIn: false,
  });
}

async function loadStats(store: DataStore, userId: string) {
  const [streak, badges, challenges, goals, accounts] = await Promise.all([
    store.getSavingsStreak(userId),
    store.listUserBadges(userId),
    store.listChallengeParticipations(userId),
    store.listGoals(userId),
    store.listBankAccounts(userId),
  ]);
  return {
    currentStreak: streak?.currentStreak ?? 0,
    badgeCount: badges.length,
    challengeCount: challenges.filter((item) => item.status === "completed").length,
    badges: badges
      .map((badge) => badgeById(badge.badgeId))
      .filter((badge) => badge !== null)
      .map((badge) => ({ id: badge.id, name: badge.name })),
    goals: goals.map((goal) => {
      const linked = goal.linkedAccountId
        ? accounts.find((account) => account.id === goal.linkedAccountId)
        : null;
      const saved =
        linked != null ? Math.max(0, linked.balanceCents) : goal.currentAmountCents;
      return {
        name: hideMoney(goal.name),
        progress: goalProgressPercent(saved, goal.targetAmountCents),
        pace: goalPaceStatus({
          currentAmountCents: saved,
          targetAmountCents: goal.targetAmountCents,
          targetDate: goal.targetDate,
          createdAt: goal.createdAt,
        }),
      };
    }),
  };
}

function otherId(partnership: PartnershipRecord, userId: string) {
  return partnership.requesterId === userId
    ? partnership.addresseeId
    : partnership.requesterId;
}

function entryFrom(
  user: UserRecord,
  stats: Awaited<ReturnType<typeof loadStats>>,
  anonymous: boolean,
): LeaderboardEntry {
  return {
    userId: user.id,
    displayName: anonymous
      ? anonymousName(user.id)
      : publicName(user.firstName, user.lastName),
    currentStreak: stats.currentStreak,
    badgeCount: stats.badgeCount,
    challengeCount: stats.challengeCount,
  };
}

export async function updateCommunityProfile(
  store: DataStore,
  user: UserRecord,
  patch: {
    username?: string;
    country?: string;
    showOnFriendLeaderboard?: boolean;
    regionalOptIn?: boolean;
  },
) {
  const current = await ensureCommunityProfile(store, user);
  const next: CommunityProfileRecord = { ...current };
  if (typeof patch.username === "string") {
    const username = patch.username.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(username)) {
      throw new ApiError(400, "Usernames are 3 to 20 letters, numbers, or underscores.", {
        username: "Use 3 to 20 letters, numbers, or underscores.",
      });
    }
    const taken = await store.findCommunityProfileByUsername(username);
    if (taken && taken.userId !== user.id) {
      throw new ApiError(400, "That username is already taken.", {
        username: "That username is already taken.",
      });
    }
    next.username = username;
  }
  if (typeof patch.country === "string") {
    const country = patch.country.trim().slice(0, 56);
    if (country.length < 2) {
      throw new ApiError(400, "Enter a country.", { country: "Enter a country." });
    }
    next.country = country;
  }
  if (typeof patch.showOnFriendLeaderboard === "boolean") {
    next.showOnFriendLeaderboard = patch.showOnFriendLeaderboard;
  }
  if (typeof patch.regionalOptIn === "boolean") {
    if (patch.regionalOptIn) {
      requireSocialAccess(user);
    }
    next.regionalOptIn = patch.regionalOptIn;
  }
  const saved = await store.saveCommunityProfile(next);
  if (typeof patch.regionalOptIn === "boolean") {
    await refreshRegionalLeaderboards(store);
  }
  return saved;
}

export async function readPartners(store: DataStore, user: UserRecord) {
  requireActiveAccount(user);
  const profile = await ensureCommunityProfile(store, user);
  const partnerships = await store.listPartnerships(user.id);
  const incoming = [];
  const outgoing = [];
  const partners = [];

  for (const partnership of partnerships) {
    if (partnership.status !== "pending" && partnership.status !== "accepted") {
      continue;
    }
    const partner = await store.getUserById(otherId(partnership, user.id));
    if (!partner) {
      continue;
    }
    const partnerProfile = await ensureCommunityProfile(store, partner);
    const summary = {
      partnershipId: partnership.id,
      displayName: publicName(partner.firstName, partner.lastName),
      username: partnerProfile.username,
    };
    if (partnership.status === "pending") {
      if (partnership.addresseeId === user.id) {
        incoming.push(summary);
      } else {
        outgoing.push(summary);
      }
      continue;
    }
    const stats = await loadStats(store, partner.id);
    const messages = await store.listEncouragements(partnership.id);
    partners.push({
      ...summary,
      streak: stats.currentStreak,
      goals: stats.goals.map((goal) => ({ name: goal.name, progress: goal.progress })),
      badges: stats.badges,
      messages: messages.slice(-30).map((message) => ({
        id: message.id,
        fromYou: message.fromUserId === user.id,
        text: encouragementById(message.preset)?.text ?? "Nice work.",
        createdAt: message.createdAt,
      })),
    });
  }

  return {
    username: profile.username,
    presets: ENCOURAGEMENTS.map((item) => ({ id: item.id, text: item.text })),
    incoming,
    outgoing,
    partners,
  };
}

export async function requestPartner(store: DataStore, user: UserRecord, username: string) {
  requireSocialAccess(user);
  await ensureCommunityProfile(store, user);
  const handle = username.trim().toLowerCase();
  const targetProfile = await store.findCommunityProfileByUsername(handle);
  if (!targetProfile) {
    throw new ApiError(404, "No student uses that username.", {
      username: "No student uses that username.",
    });
  }
  if (targetProfile.userId === user.id) {
    throw new ApiError(400, "You cannot partner with yourself.", {
      username: "You cannot partner with yourself.",
    });
  }
  const target = await store.getUserById(targetProfile.userId);
  if (!target || target.status !== "active") {
    throw new ApiError(404, "No student uses that username.", {
      username: "No student uses that username.",
    });
  }
  const existing = await store.listPartnerships(user.id);
  const open = existing.find((item) => {
    const pair = [item.requesterId, item.addresseeId];
    return (
      pair.includes(user.id) &&
      pair.includes(target.id) &&
      (item.status === "pending" || item.status === "accepted")
    );
  });
  if (open) {
    throw new ApiError(400, "You already have an open request with that student.");
  }
  await store.savePartnership({
    id: randomUUID(),
    requesterId: user.id,
    addresseeId: target.id,
    status: "pending",
    createdAt: new Date().toISOString(),
    respondedAt: null,
    endedAt: null,
  });
  return readPartners(store, user);
}

export async function respondToPartnership(
  store: DataStore,
  user: UserRecord,
  partnershipId: string,
  action: "accept" | "decline" | "end",
) {
  requireSocialAccess(user);
  const partnership = await store.getPartnership(partnershipId);
  if (
    !partnership ||
    (partnership.requesterId !== user.id && partnership.addresseeId !== user.id)
  ) {
    throw new ApiError(404, "That partner request was not found.");
  }
  const now = new Date().toISOString();
  if (action === "end") {
    if (partnership.status !== "accepted") {
      throw new ApiError(400, "Only an active partnership can be ended.");
    }
    await store.savePartnership({ ...partnership, status: "ended", endedAt: now });
    return readPartners(store, user);
  }
  if (partnership.addresseeId !== user.id || partnership.status !== "pending") {
    throw new ApiError(400, "That request is no longer waiting on you.");
  }
  await store.savePartnership({
    ...partnership,
    status: action === "accept" ? "accepted" : "declined",
    respondedAt: now,
  });
  return readPartners(store, user);
}

export async function sendEncouragement(
  store: DataStore,
  user: UserRecord,
  partnershipId: string,
  preset: string,
) {
  requireSocialAccess(user);
  const message = encouragementById(preset);
  if (!message) {
    throw new ApiError(400, "Choose one of the encouragement messages.");
  }
  const partnership = await store.getPartnership(partnershipId);
  if (
    !partnership ||
    partnership.status !== "accepted" ||
    (partnership.requesterId !== user.id && partnership.addresseeId !== user.id)
  ) {
    throw new ApiError(404, "That partnership is not active.");
  }
  await store.createEncouragement({
    id: randomUUID(),
    partnershipId,
    fromUserId: user.id,
    toUserId: otherId(partnership, user.id),
    preset: message.id,
    createdAt: new Date().toISOString(),
  });
  return readPartners(store, user);
}

async function buildFriendSnapshot(store: DataStore, viewerId: string) {
  const viewer = await store.getUserById(viewerId);
  if (!viewer) {
    return;
  }
  const partnerships = await store.listPartnerships(viewerId);
  const ids = new Set<string>([viewerId]);
  for (const partnership of partnerships) {
    if (partnership.status === "accepted") {
      ids.add(otherId(partnership, viewerId));
    }
  }
  const entries: LeaderboardEntry[] = [];
  for (const id of ids) {
    const member = await store.getUserById(id);
    if (!member || member.status !== "active") {
      continue;
    }
    entries.push(entryFrom(member, await loadStats(store, id), false));
  }
  await store.saveLeaderboardSnapshot({
    scope: "friends",
    scopeKey: viewerId,
    weekStart: mondayOf(todayIso()),
    computedAt: new Date().toISOString(),
    entries,
  });
}

function parseMetric(value: string | null): BoardMetric {
  if (value === "badges" || value === "challenges") {
    return value;
  }
  return "streak";
}

export async function readFriendLeaderboard(
  store: DataStore,
  user: UserRecord,
  sort: string | null,
) {
  requireActiveAccount(user);
  const profile = await ensureCommunityProfile(store, user);
  const weekStart = mondayOf(todayIso());
  let snapshot = await store.getLeaderboardSnapshot("friends", user.id, weekStart);
  if (!snapshot) {
    await buildFriendSnapshot(store, user.id);
    snapshot = await store.getLeaderboardSnapshot("friends", user.id, weekStart);
  }
  const partnerships = await store.listPartnerships(user.id);
  const accepted = new Set(
    partnerships
      .filter((item) => item.status === "accepted")
      .map((item) => otherId(item, user.id)),
  );
  const included = new Set<string>();
  const rows = [];
  for (const entry of snapshot?.entries ?? []) {
    if (entry.userId !== user.id && !accepted.has(entry.userId)) {
      continue;
    }
    if (entry.userId !== user.id) {
      const partnerProfile = await store.getCommunityProfile(entry.userId);
      if (partnerProfile && !partnerProfile.showOnFriendLeaderboard) {
        continue;
      }
    }
    included.add(entry.userId);
    const member = await store.getUserById(entry.userId);
    rows.push({
      displayName: member
        ? publicName(member.firstName, member.lastName)
        : entry.displayName,
      currentStreak: entry.currentStreak,
      badgeCount: entry.badgeCount,
      challengeCount: entry.challengeCount,
      isYou: entry.userId === user.id,
    });
  }
  const missing = [user.id, ...accepted].filter((id) => !included.has(id));
  for (const id of missing) {
    if (id !== user.id) {
      const partnerProfile = await store.getCommunityProfile(id);
      if (partnerProfile && !partnerProfile.showOnFriendLeaderboard) {
        continue;
      }
    }
    const member = await store.getUserById(id);
    if (!member) {
      continue;
    }
    const stats = await loadStats(store, id);
    rows.push({
      displayName: publicName(member.firstName, member.lastName),
      currentStreak: stats.currentStreak,
      badgeCount: stats.badgeCount,
      challengeCount: stats.challengeCount,
      isYou: id === user.id,
    });
  }
  const metric = parseMetric(sort);
  return {
    sort: metric,
    showOnFriendLeaderboard: profile.showOnFriendLeaderboard,
    updatedAt: snapshot?.computedAt ?? null,
    rankings: rankBoard(rows, metric),
  };
}

export async function refreshRegionalLeaderboards(store: DataStore) {
  const [users, profiles] = await Promise.all([
    store.listUsers(),
    store.listCommunityProfiles(),
  ]);
  const profileByUser = new Map(profiles.map((profile) => [profile.userId, profile]));
  const weekStart = mondayOf(todayIso());
  const computedAt = new Date().toISOString();
  const groups = new Map<string, LeaderboardEntry[]>();
  const bucket = (scope: LeaderboardSnapshotRecord["scope"], key: string) => {
    if (!key) {
      return "";
    }
    const id = `${scope}\n${key}`;
    if (!groups.has(id)) {
      groups.set(id, []);
    }
    return id;
  };
  for (const user of users) {
    const profile = profileByUser.get(user.id);
    const campus = bucket("campus", campusKey(user.schoolName));
    const city = bucket("city", cityKey(user.city, user.state));
    const country = bucket("country", countryKey(profile?.country || "United States"));
    const visible = Boolean(profile?.regionalOptIn) && user.status === "active";
    if (!visible) {
      continue;
    }
    const entry = entryFrom(user, await loadStats(store, user.id), user.ageGroup === "minor");
    for (const id of [campus, city, country]) {
      if (id) {
        groups.get(id)?.push(entry);
      }
    }
  }
  for (const [id, entries] of groups) {
    const [scope, scopeKey] = id.split("\n") as [LeaderboardSnapshotRecord["scope"], string];
    await store.saveLeaderboardSnapshot({
      scope,
      scopeKey,
      weekStart,
      computedAt,
      entries,
    });
  }
}

export async function refreshBoardsAfterStreak(store: DataStore, userId: string) {
  const partnerships = await store.listPartnerships(userId);
  const viewers = new Set<string>([userId]);
  for (const partnership of partnerships) {
    if (partnership.status === "accepted") {
      viewers.add(partnership.requesterId);
      viewers.add(partnership.addresseeId);
    }
  }
  for (const viewerId of viewers) {
    await buildFriendSnapshot(store, viewerId);
  }
  await refreshRegionalLeaderboards(store);
}

export async function readRegionalLeaderboard(
  store: DataStore,
  user: UserRecord,
  level: string | null,
) {
  requireActiveAccount(user);
  const scope: LeaderboardSnapshotRecord["scope"] =
    level === "city" || level === "country" ? level : "campus";
  const profile = await ensureCommunityProfile(store, user);
  const key =
    scope === "campus"
      ? campusKey(user.schoolName)
      : scope === "city"
        ? cityKey(user.city, user.state)
        : countryKey(profile.country || "United States");
  const locationLabel =
    scope === "campus"
      ? user.schoolName
      : scope === "city"
        ? [user.city, user.state].filter(Boolean).join(", ")
        : profile.country || "United States";
  const minorBlocked = user.ageGroup === "minor" && user.status !== "active";
  if (!key) {
    return {
      level: scope,
      locationLabel: "",
      needsLocation: true,
      optedIn: profile.regionalOptIn,
      eligible: !minorBlocked,
      anonymous: user.ageGroup === "minor",
      country: profile.country,
      username: profile.username,
      updatedAt: null,
      rankings: [],
      you: null,
    };
  }
  const weekStart = mondayOf(todayIso());
  let snapshot = await store.getLeaderboardSnapshot(scope, key, weekStart);
  if (!snapshot) {
    await refreshRegionalLeaderboards(store);
    snapshot = await store.getLeaderboardSnapshot(scope, key, weekStart);
  }
  const visible = (snapshot?.entries ?? []).map((entry) => ({
    displayName: entry.displayName,
    currentStreak: entry.currentStreak,
    badgeCount: entry.badgeCount,
    challengeCount: entry.challengeCount,
    isYou: entry.userId === user.id,
  }));
  const rankings = rankBoard(visible, "streak");
  const you = rankings.find((row) => row.isYou) ?? null;
  return {
    level: scope,
    locationLabel,
    needsLocation: false,
    optedIn: profile.regionalOptIn,
    eligible: !minorBlocked,
    anonymous: user.ageGroup === "minor",
    country: profile.country,
    username: profile.username,
    updatedAt: snapshot?.computedAt ?? null,
    rankings: rankings.slice(0, 25),
    you,
  };
}
