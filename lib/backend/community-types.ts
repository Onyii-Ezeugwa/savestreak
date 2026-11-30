export interface CommunityProfileRecord {
  userId: string;
  username: string;
  country: string;
  showOnFriendLeaderboard: boolean;
  regionalOptIn: boolean;
}

export type PartnershipStatus = "pending" | "accepted" | "declined" | "ended";

export interface PartnershipRecord {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: PartnershipStatus;
  createdAt: string;
  respondedAt: string | null;
  endedAt: string | null;
}

export interface EncouragementRecord {
  id: string;
  partnershipId: string;
  fromUserId: string;
  toUserId: string;
  preset: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  currentStreak: number;
  badgeCount: number;
  challengeCount: number;
}

export interface LeaderboardSnapshotRecord {
  scope: "friends" | "campus" | "city" | "country";
  scopeKey: string;
  weekStart: string;
  computedAt: string;
  entries: LeaderboardEntry[];
}

export type ReminderType = "streak" | "goal" | "challenge";
export type ReminderChannel = "in_app" | "email";

export interface ReminderPreferenceRecord {
  userId: string;
  streakInApp: boolean;
  streakEmail: boolean;
  goalInApp: boolean;
  goalEmail: boolean;
  challengeInApp: boolean;
  challengeEmail: boolean;
}

export interface ReminderLogRecord {
  id: string;
  userId: string;
  type: ReminderType;
  day: string;
  channels: ReminderChannel[];
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}
