import { jsonError, jsonOk } from "@/lib/backend/http";
import { requireActiveAccount } from "@/lib/backend/goals-service";
import {
  readReminders,
  saveReminderSettings,
} from "@/lib/backend/reminder-service";
import type { ReminderPreferenceRecord } from "@/lib/backend/community-types";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

const FLAGS = [
  "streakInApp",
  "streakEmail",
  "goalInApp",
  "goalEmail",
  "challengeInApp",
  "challengeEmail",
] as const;

export async function GET() {
  try {
    const user = await requireUserRecord();
    requireActiveAccount(user);
    const { store } = await getServices();
    return jsonOk(await readReminders(store, user));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUserRecord();
    requireActiveAccount(user);
    const body = (await request.json()) as Record<string, unknown>;
    const patch: Partial<Omit<ReminderPreferenceRecord, "userId">> = {};
    for (const flag of FLAGS) {
      if (typeof body[flag] === "boolean") {
        patch[flag] = body[flag];
      }
    }
    const { store } = await getServices();
    await saveReminderSettings(store, user.id, patch);
    return jsonOk(await readReminders(store, user));
  } catch (error) {
    return jsonError(error);
  }
}
