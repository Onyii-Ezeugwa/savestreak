import { jsonError, jsonOk } from "@/lib/backend/http";
import { requireActiveAccount } from "@/lib/backend/goals-service";
import { readLearningProgress } from "@/lib/backend/learning-progress";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function GET() {
  try {
    const user = await requireUserRecord();
    requireActiveAccount(user);
    const { store } = await getServices();
    return jsonOk(await readLearningProgress(store, user));
  } catch (error) {
    return jsonError(error);
  }
}
