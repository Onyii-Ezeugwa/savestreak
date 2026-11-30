import { readPartners, requestPartner } from "@/lib/backend/community-service";
import { jsonError, jsonOk } from "@/lib/backend/http";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function GET() {
  try {
    const user = await requireUserRecord();
    const { store } = await getServices();
    return jsonOk(await readPartners(store, user));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUserRecord();
    const body = (await request.json()) as { username?: unknown };
    const username = typeof body.username === "string" ? body.username : "";
    const { store } = await getServices();
    return jsonOk(await requestPartner(store, user, username), 201);
  } catch (error) {
    return jsonError(error);
  }
}
