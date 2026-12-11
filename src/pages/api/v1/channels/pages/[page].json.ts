import type { APIContext } from "astro";

import { loadChannels } from "@/lib/api/content";
import { createPagePaths } from "@/lib/api/pagination";
import { createChannelListResponse } from "@/lib/api/responses";

type APIParams = { page: string };

export const GET = ({
  params,
  site,
}: APIContext<{}, APIParams>): Promise<Response> =>
  createChannelListResponse(Number(params.page), site);

export async function getStaticPaths() {
  const channels = await loadChannels();

  return createPagePaths(channels.length);
}
