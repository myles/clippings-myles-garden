import config from "@/config";

import { loadBlocks, loadChannels } from "./content";
import { formatBlockToApi, formatChannelToApi } from "./format";
import { paginate } from "./pagination";
import { paginatedSchema } from "./schemas";
import { apiBlockSchema } from "./schemas/block";
import { apiChannelSchema } from "./schemas/channel";
import urls from "./urls";

const DEFAULT_SITE = new URL(config.SITE_URL);

export const createBlockListResponse = async (
  page: number,
  site: URL = DEFAULT_SITE,
): Promise<Response> => {
  const { result, ...envelope } = paginate(await loadBlocks(), {
    page,
    site,
    getPath: urls.blocks.list,
  });

  return Response.json(
    paginatedSchema(apiBlockSchema).parse({
      ...envelope,
      result: result.map((block) => formatBlockToApi(block, site)),
    }),
  );
};

export const createChannelListResponse = async (
  page: number,
  site: URL = DEFAULT_SITE,
): Promise<Response> => {
  const { result, ...envelope } = paginate(await loadChannels(), {
    page,
    site,
    getPath: urls.channels.list,
  });

  return Response.json(
    paginatedSchema(apiChannelSchema).parse({
      ...envelope,
      result: result.map((channel) => formatChannelToApi(channel, site)),
    }),
  );
};
