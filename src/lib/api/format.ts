import type { Block, Channel, ImageSchema, User } from "../schemas";
import type { PublishedChannel } from "./content.types";

import {
  isAttachmentBlock,
  isChannelBlock,
  isEmbedBlock,
  isImageBlock,
  isLinkBlock,
  isTextBlock,
} from "../content";
import siteUrls from "../urls";
import { type ApiBlock, apiBlockSchema } from "./schemas/block";
import { type ApiChannel, apiChannelSchema } from "./schemas/channel";
import apiUrls from "./urls";

/**
 * Parsing against the API schema drops any Are.na field it doesn't name, so
 * nothing reaches the public API by accident.
 */
export const formatBlockToApi = (block: Block, site: URL): ApiBlock =>
  apiBlockSchema.parse({
    ...formatTimestamps(block),
    ...formatBlockContent(block),
    id: block.id,
    type: block.data.type,
    title: block.data.title,
    description: block.data.description,
    api_url: new URL(apiUrls.blocks.detail(block), site).href,
    html_url: new URL(siteUrls.block.detail(block.id), site).href,
    arena_url: isChannelBlock(block)
      ? siteUrls.external.channel(block.data.slug)
      : siteUrls.external.block(block.id),
  });

export const formatChannelToApi = (
  { channel, path }: PublishedChannel,
  site: URL,
): ApiChannel =>
  apiChannelSchema.parse({
    ...formatTimestamps(channel),
    id: channel.id,
    slug: channel.data.slug,
    title: channel.data.title,
    description: channel.data.description,
    api_url: new URL(apiUrls.channels.detail(channel), site).href,
    html_url: new URL(path, site).href,
    arena_url: siteUrls.external.channel(channel.data.slug),
  });

// The fields that differ from one block type to the next.
const formatBlockContent = (block: Block) => {
  if (isChannelBlock(block)) {
    return { slug: block.data.slug };
  }

  if (isAttachmentBlock(block)) {
    return {
      ...formatOwnership(block),
      attachment: block.data.attachment,
      image: formatImage(block.data.image),
    };
  }

  if (isEmbedBlock(block)) {
    return {
      ...formatOwnership(block),
      embed: block.data.embed,
      image: formatImage(block.data.image),
    };
  }

  if (isImageBlock(block)) {
    return {
      ...formatOwnership(block),
      image: formatImage(block.data.image),
    };
  }

  if (isLinkBlock(block)) {
    return {
      ...formatOwnership(block),
      image: formatImage(block.data.image),
      content: block.data.content,
    };
  }

  if (isTextBlock(block)) {
    return { ...formatOwnership(block), content: block.data.content };
  }

  throw new Error(`Unsupported block type: ${block.data.type}`);
};

type OwnedData = { user: User; source: { url: string } | null };

const formatOwnership = ({ data }: { data: OwnedData }) => ({
  user: {
    name: data.user.name,
    slug: data.user.slug,
    arena_url: siteUrls.external.user(data.user.slug),
  },
  source: data.source,
});

const formatImage = (image: ImageSchema | null) =>
  image && { ...image, url: image.src };

// Always UTC, so the output doesn't depend on the build machine's timezone.
const formatTimestamps = ({ data }: Block | Channel) => ({
  created_at: data.created_at.toISOString(),
  updated_at: data.updated_at.toISOString(),
});
