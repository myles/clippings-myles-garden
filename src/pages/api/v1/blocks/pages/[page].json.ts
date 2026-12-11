import type { APIContext } from "astro";

import { loadBlocks } from "@/lib/api/content";
import { createPagePaths } from "@/lib/api/pagination";
import { createBlockListResponse } from "@/lib/api/responses";

type APIParams = { page: string };

export const GET = ({
  params,
  site,
}: APIContext<{}, APIParams>): Promise<Response> =>
  createBlockListResponse(Number(params.page), site);

export async function getStaticPaths() {
  const blocks = await loadBlocks();

  return createPagePaths(blocks.length);
}
