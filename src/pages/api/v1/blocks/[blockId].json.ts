import type { APIContext } from "astro";

import type { Block } from "@/lib/schemas";

import config from "@/config";
import { loadBlocks } from "@/lib/api/content";
import { formatBlockToApi } from "@/lib/api/format";

type APIParams = { blockId: string };
type APIProps = { block: Block };

export const GET = ({
  props,
  site = new URL(config.SITE_URL),
}: APIContext<APIProps, APIParams>): Response =>
  Response.json(formatBlockToApi(props.block, site));

export async function getStaticPaths() {
  const blocks = await loadBlocks();

  return blocks.map((block) => ({
    params: { blockId: block.id },
    props: { block },
  }));
}
