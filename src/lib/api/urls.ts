import type {
  ApiBlockEntry,
  ApiChannelEntry,
  ApiListOptions,
} from "./urls.types";

export default {
  blocks: {
    detail: (block: ApiBlockEntry) => `/api/v1/blocks/${block.id}.json`,
    list: (options?: ApiListOptions) =>
      `/api/v1/blocks/pages/${options?.page ?? 1}.json`,
  },
  channels: {
    detail: (channel: ApiChannelEntry) => `/api/v1/channels/${channel.id}.json`,
    list: (options?: ApiListOptions) =>
      `/api/v1/channels/pages/${options?.page ?? 1}.json`,
  },
};
