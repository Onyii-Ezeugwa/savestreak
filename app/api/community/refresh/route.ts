import { refreshRegionalLeaderboards } from "@/lib/backend/community-service";
import { jsonError, jsonOk } from "@/lib/backend/http";
import { getServices, requireUserRecord } from "@/lib/backend/runtime";

export async function POST() {
  try {
    await requireUserRecord();
    const { store } = await getServices();
    await refreshRegionalLeaderboards(store);
    return jsonOk({ refreshed: true });
  } catch (error) {
    return jsonError(error);
  }
}
