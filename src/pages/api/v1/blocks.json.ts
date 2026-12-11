import type { APIContext } from "astro";

import { createBlockListResponse } from "@/lib/api/responses";

export const GET = ({ site }: APIContext): Promise<Response> =>
  createBlockListResponse(1, site);
