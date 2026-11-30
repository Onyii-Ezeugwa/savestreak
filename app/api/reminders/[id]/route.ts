import { jsonError, jsonOk } from "@/lib/backend/http";
import { markReminderRead, readReminders } from "@/lib/backend/reminder-service";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUserRecord();
    const { id } = await context.params;
    const { store } = await getServices();
    await markReminderRead(store, user.id, id);
    return jsonOk(await readReminders(store, user));
  } catch (error) {
    return jsonError(error);
  }
}
