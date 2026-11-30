import {
  readRegionalLeaderboard,
  updateCommunityProfile,
} from "@/lib/backend/community-service";
import { jsonError, jsonOk } from "@/lib/backend/http";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function GET(request: Request) {
  try {
    const user = await requireUserRecord();
    const level = new URL(request.url).searchParams.get("level");
    const { store } = await getServices();
    return jsonOk(await readRegionalLeaderboard(store, user, level));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUserRecord();
    const body = (await request.json()) as {
      username?: unknown;
      country?: unknown;
      regionalOptIn?: unknown;
      level?: unknown;
    };
    const { store } = await getServices();
    await updateCommunityProfile(store, user, {
      ...(typeof body.username === "string" ? { username: body.username } : {}),
      ...(typeof body.country === "string" ? { country: body.country } : {}),
      ...(typeof body.regionalOptIn === "boolean" ? { regionalOptIn: body.regionalOptIn } : {}),
    });
    const level = typeof body.level === "string" ? body.level : null;
    return jsonOk(await readRegionalLeaderboard(store, user, level));
  } catch (error) {
    return jsonError(error);
  }
}
