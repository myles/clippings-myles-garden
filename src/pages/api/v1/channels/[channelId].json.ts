import type { APIContext } from "astro";

import type { PublishedChannel } from "@/lib/api/content.types";

import config from "@/config";
import { loadChannels } from "@/lib/api/content";
import { formatChannelToApi } from "@/lib/api/format";

type APIParams = { channelId: string };
type APIProps = { published: PublishedChannel };

export const GET = ({
  props,
  site = new URL(config.SITE_URL),
}: APIContext<APIProps, APIParams>): Response =>
  Response.json(formatChannelToApi(props.published, site));

export async function getStaticPaths() {
  const channels = await loadChannels();

  return channels.map((published) => ({
    params: { channelId: published.channel.id },
    props: { published },
  }));
}
