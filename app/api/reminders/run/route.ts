import { jsonError, jsonOk } from "@/lib/backend/http";
import { deliverReminders } from "@/lib/backend/reminder-service";
import { requireActiveAccount } from "@/lib/backend/goals-service";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function POST() {
  try {
    const user = await requireUserRecord();
    requireActiveAccount(user);
    const { store } = await getServices();
    const sent = await deliverReminders(store, user);
    return jsonOk({ sent });
  } catch (error) {
    return jsonError(error);
  }
}
