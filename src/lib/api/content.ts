import { getLiveCollection, getLiveEntry } from "astro:content";

import config from "@/config";

import type { Block } from "../schemas";
import type { PublishedChannel } from "./content.types";

import { sortBlocksByCreatedAt } from "../content";
import urls from "../urls";
import { uniqueById } from "./pagination";

const { ARENA_MAIN_CHANNEL_ID, ARENA_OTHER_CHANNEL_IDS } = config;

/** Every channel on the site, main channel first. */
export const loadChannels = async (): Promise<PublishedChannel[]> => {
  const channels = await Promise.all([
    loadChannel(ARENA_MAIN_CHANNEL_ID, urls.index()),
    ...ARENA_OTHER_CHANNEL_IDS.map((channelId) =>
      loadChannel(channelId, urls.channel.detail(channelId)),
    ),
  ]);

  // The main channel can also be listed as one of the others.
  return uniqueById(channels, ({ channel }) => channel.id);
};

/** Every block on the site, newest first, once each. */
export const loadBlocks = async (): Promise<Block[]> => {
  const blocks = await Promise.all(
    [ARENA_MAIN_CHANNEL_ID, ...ARENA_OTHER_CHANNEL_IDS].map(loadChannelBlocks),
  );

  return uniqueById(blocks.flat(), (block) => block.id).toSorted(
    sortBlocksByCreatedAt,
  );
};

const loadChannel = async (
  channelId: string,
  path: string,
): Promise<PublishedChannel> => {
  const { entry, error } = await getLiveEntry("channels", channelId);
  if (!entry) {
    throw error ?? new Error(`Are.na channel "${channelId}" not found.`);
  }

  return { channel: entry, path };
};

const loadChannelBlocks = async (channelId: string): Promise<Block[]> => {
  const { entries, error } = await getLiveCollection("blocks", { channelId });
  if (!entries) {
    throw error ?? new Error(`Are.na channel "${channelId}" has no blocks.`);
  }

  return entries;
};
