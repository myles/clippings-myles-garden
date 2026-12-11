import type { APIContext } from "astro";

import { createChannelListResponse } from "@/lib/api/responses";

export const GET = ({ site }: APIContext): Promise<Response> =>
  createChannelListResponse(1, site);
