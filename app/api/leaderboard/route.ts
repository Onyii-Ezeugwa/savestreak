import {
  readFriendLeaderboard,
  updateCommunityProfile,
} from "@/lib/backend/community-service";
import { jsonError, jsonOk } from "@/lib/backend/http";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function GET(request: Request) {
  try {
    const user = await requireUserRecord();
    const sort = new URL(request.url).searchParams.get("sort");
    const { store } = await getServices();
    return jsonOk(await readFriendLeaderboard(store, user, sort));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUserRecord();
    const body = (await request.json()) as { showOnFriendLeaderboard?: unknown };
    const { store } = await getServices();
    if (typeof body.showOnFriendLeaderboard === "boolean") {
      await updateCommunityProfile(store, user, {
        showOnFriendLeaderboard: body.showOnFriendLeaderboard,
      });
    }
    return jsonOk(await readFriendLeaderboard(store, user, null));
  } catch (error) {
    return jsonError(error);
  }
}
