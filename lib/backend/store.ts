import type {
  CommunityProfileRecord,
  EncouragementRecord,
  LeaderboardSnapshotRecord,
  PartnershipRecord,
  ReminderLogRecord,
  ReminderPreferenceRecord,
} from "./community-types";
import type {
  ConsentRecord,
  ConsentResendRecord,
  GoalChangeRecord,
  GoalRecord,
  GoalSuggestionRecord,
  PasswordResetRecord,
  UserRecord,
} from "./types";
import type {
  BankAccountRecord,
  BankConnectionRecord,
} from "./bank-types";
import type { ExpenseRecord } from "./expense-types";
import type {
  BalanceSnapshotRecord,
  ChallengeParticipationRecord,
  LessonQuizAttemptRecord,
  LessonQuizRecord,
  LessonReadRecord,
  LessonRecord,
  LessonSaveRecord,
  SavingsStreakRecord,
  StatementTransactionRecord,
  StreakWeekRecord,
  UserBadgeRecord,
  WeeklySummaryRecord,
} from "./habit-types";

export interface DataStore {
  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserById(id: string): Promise<UserRecord | null>;
  getAuthUserIdByEmail?(email: string): Promise<string | null>;
  createUser(user: UserRecord): Promise<UserRecord>;
  updateUser(user: UserRecord): Promise<UserRecord>;
  createPasswordReset(reset: PasswordResetRecord): Promise<void>;
  invalidateOpenPasswordResets(userId: string): Promise<void>;
  claimPasswordReset(
    tokenHash: string,
    usedAt: string,
  ): Promise<
    | { status: "ok"; reset: PasswordResetRecord }
    | { status: "missing" | "used" | "expired" }
  >;
  releasePasswordReset(id: string): Promise<void>;
  createConsent(consent: ConsentRecord): Promise<ConsentRecord>;
  getConsentByToken(token: string): Promise<ConsentRecord | null>;
  getConsentByUserId(userId: string): Promise<ConsentRecord | null>;
  updateConsent(consent: ConsentRecord): Promise<ConsentRecord>;
  countConsentResends(userId: string, since: string): Promise<number>;
  createConsentResend(record: ConsentResendRecord): Promise<void>;
  listGoalChanges(userId: string): Promise<GoalChangeRecord[]>;
  createGoalChange(change: GoalChangeRecord): Promise<void>;
  listGoalSuggestions(userId: string, goalId: string): Promise<GoalSuggestionRecord[]>;
  saveGoalSuggestions(rows: GoalSuggestionRecord[]): Promise<void>;
  closeOpenGoalSuggestions(goalId: string, userId: string): Promise<void>;
  setGoalSuggestionStatus(
    id: string,
    userId: string,
    status: GoalSuggestionRecord["status"],
  ): Promise<GoalSuggestionRecord | null>;
  listGoals(userId: string): Promise<GoalRecord[]>;
  getGoal(id: string, userId: string): Promise<GoalRecord | null>;
  createGoal(goal: GoalRecord): Promise<GoalRecord>;
  updateGoal(goal: GoalRecord): Promise<GoalRecord>;
  deleteGoal(id: string, userId: string): Promise<boolean>;
  listBankConnections(userId: string): Promise<BankConnectionRecord[]>;
  getBankConnection(
    id: string,
    userId: string,
  ): Promise<BankConnectionRecord | null>;
  createBankConnection(
    connection: BankConnectionRecord,
  ): Promise<BankConnectionRecord>;
  updateBankConnection(
    connection: BankConnectionRecord,
  ): Promise<BankConnectionRecord>;
  deleteBankConnection(id: string, userId: string): Promise<boolean>;
  listBankAccounts(userId: string): Promise<BankAccountRecord[]>;
  listBankAccountsByConnection(
    connectionId: string,
  ): Promise<BankAccountRecord[]>;
  getBankAccount(
    id: string,
    userId: string,
  ): Promise<BankAccountRecord | null>;
  replaceBankAccounts(
    connectionId: string,
    accounts: BankAccountRecord[],
  ): Promise<BankAccountRecord[]>;
  listExpenses(userId: string): Promise<ExpenseRecord[]>;
  createExpense(expense: ExpenseRecord): Promise<ExpenseRecord>;
  deleteExpense(id: string, userId: string): Promise<boolean>;
  uploadReceipt?(
    userId: string,
    expenseId: string,
    bytes: Buffer,
    mimeType: string,
  ): Promise<string>;
  getReceiptSignedUrl?(path: string): Promise<string | null>;
  listBalanceSnapshots(userId: string): Promise<BalanceSnapshotRecord[]>;
  addBalanceSnapshot(
    snapshot: BalanceSnapshotRecord,
  ): Promise<BalanceSnapshotRecord>;
  replaceStreakWeeks(userId: string, weeks: StreakWeekRecord[]): Promise<void>;
  getSavingsStreak(userId: string): Promise<SavingsStreakRecord | null>;
  saveSavingsStreak(streak: SavingsStreakRecord): Promise<SavingsStreakRecord>;
  listStatementTransactions(
    userId: string,
  ): Promise<StatementTransactionRecord[]>;
  createStatementTransactions(
    rows: StatementTransactionRecord[],
  ): Promise<void>;
  listLessons(): Promise<LessonRecord[]>;
  saveLessons(lessons: LessonRecord[]): Promise<void>;
  listLessonReads(userId: string): Promise<LessonReadRecord[]>;
  markLessonRead(read: LessonReadRecord): Promise<void>;
  listLessonSaves(userId: string): Promise<LessonSaveRecord[]>;
  setLessonSaved(save: LessonSaveRecord, saved: boolean): Promise<void>;
  listUserBadges(userId: string): Promise<UserBadgeRecord[]>;
  awardBadge(badge: UserBadgeRecord): Promise<boolean>;
  listWeeklySummaries(userId: string): Promise<WeeklySummaryRecord[]>;
  getWeeklySummary(
    userId: string,
    weekStart: string,
  ): Promise<WeeklySummaryRecord | null>;
  saveWeeklySummary(
    summary: WeeklySummaryRecord,
  ): Promise<WeeklySummaryRecord>;
  listChallengeParticipations(userId: string): Promise<ChallengeParticipationRecord[]>;
  createChallengeParticipation(
    row: ChallengeParticipationRecord,
  ): Promise<ChallengeParticipationRecord>;
  updateChallengeParticipation(
    row: ChallengeParticipationRecord,
  ): Promise<ChallengeParticipationRecord>;
  saveLessonQuizzes(quizzes: LessonQuizRecord[]): Promise<void>;
  listLessonQuizAttempts(
    userId: string,
    lessonId: string,
  ): Promise<LessonQuizAttemptRecord[]>;
  createLessonQuizAttempt(
    row: LessonQuizAttemptRecord,
  ): Promise<LessonQuizAttemptRecord>;
  listUserQuizAttempts(userId: string): Promise<LessonQuizAttemptRecord[]>;
  listUsers(): Promise<UserRecord[]>;
  getCommunityProfile(userId: string): Promise<CommunityProfileRecord | null>;
  findCommunityProfileByUsername(
    username: string,
  ): Promise<CommunityProfileRecord | null>;
  saveCommunityProfile(
    profile: CommunityProfileRecord,
  ): Promise<CommunityProfileRecord>;
  listCommunityProfiles(): Promise<CommunityProfileRecord[]>;
  listPartnerships(userId: string): Promise<PartnershipRecord[]>;
  getPartnership(id: string): Promise<PartnershipRecord | null>;
  savePartnership(row: PartnershipRecord): Promise<PartnershipRecord>;
  listEncouragements(partnershipId: string): Promise<EncouragementRecord[]>;
  createEncouragement(row: EncouragementRecord): Promise<EncouragementRecord>;
  getLeaderboardSnapshot(
    scope: LeaderboardSnapshotRecord["scope"],
    scopeKey: string,
    weekStart: string,
  ): Promise<LeaderboardSnapshotRecord | null>;
  saveLeaderboardSnapshot(row: LeaderboardSnapshotRecord): Promise<void>;
  getReminderPreference(userId: string): Promise<ReminderPreferenceRecord | null>;
  saveReminderPreference(
    row: ReminderPreferenceRecord,
  ): Promise<ReminderPreferenceRecord>;
  listReminders(userId: string): Promise<ReminderLogRecord[]>;
  findReminder(
    userId: string,
    type: ReminderLogRecord["type"],
    day: string,
  ): Promise<ReminderLogRecord | null>;
  createReminder(row: ReminderLogRecord): Promise<ReminderLogRecord>;
  markReminderRead(id: string, userId: string, readAt: string): Promise<boolean>;
}
