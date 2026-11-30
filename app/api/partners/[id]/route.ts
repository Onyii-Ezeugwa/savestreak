import {
  respondToPartnership,
  sendEncouragement,
} from "@/lib/backend/community-service";
import { jsonError, jsonOk } from "@/lib/backend/http";
import { ApiError } from "@/lib/backend/types";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUserRecord();
    const { id } = await context.params;
    const body = (await request.json()) as { action?: unknown; preset?: unknown };
    const { store } = await getServices();
    if (body.action === "encourage") {
      const preset = typeof body.preset === "string" ? body.preset : "";
      return jsonOk(await sendEncouragement(store, user, id, preset));
    }
    if (body.action === "accept" || body.action === "decline" || body.action === "end") {
      return jsonOk(await respondToPartnership(store, user, id, body.action));
    }
    throw new ApiError(400, "Choose accept, decline, end, or encourage.");
  } catch (error) {
    return jsonError(error);
  }
}
