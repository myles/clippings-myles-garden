import { describe, expect, it } from "vitest";

import type { Block, Channel } from "../schemas";

import { blockSchema, channelSchema } from "../schemas";
import { formatBlockToApi, formatChannelToApi } from "./format";

const site = new URL("https://example.com");

const markdown = { markdown: "*Hi*", html: "<em>Hi</em>", plain: "Hi" };
const timestamps = {
  created_at: "2026-01-02T00:30:00-05:00",
  updated_at: "2026-01-03T00:00:00Z",
};

const version = { src: "s", src_2x: "s2", width: 1, height: 1 };
const image = {
  alt_text: "A cat",
  blurhash: null,
  width: 800,
  height: 600,
  src: "https://media.example/cat.jpg",
  aspect_ratio: null,
  content_type: "image/jpeg",
  filename: "cat.jpg",
  file_size: 1234,
  updated_at: timestamps.updated_at,
  small: version,
  medium: version,
  large: version,
  square: version,
};

const attachment = {
  filename: "cat.pdf",
  content_type: "application/pdf",
  file_size: 99,
  file_extension: "pdf",
  updated_at: null,
  url: "https://media.example/cat.pdf",
};

const embed = {
  url: "https://video.example/1",
  type: "video",
  title: "Cat video",
  author_name: null,
  author_url: null,
  source_url: null,
  width: 640,
  height: 360,
  html: "<iframe></iframe>",
  thumbnail_url: null,
};

const channelData = {
  type: "Channel",
  slug: "cats",
  title: "Cats",
  description: null,
  state: "available",
  visibility: "public",
  ...timestamps,
};

const createBlock = (fields: Record<string, unknown>): Block => ({
  id: "42",
  data: blockSchema.parse({
    id: 42,
    base_type: "Block",
    title: "A block",
    description: markdown,
    state: "available",
    visibility: "public",
    comment_count: 0,
    user: {
      id: 7,
      type: "User",
      name: "Someone",
      slug: "someone",
      avatar: null,
      initials: "S",
    },
    source: null,
    metadata: { note: "internal" },
    _links: null,
    connection: null,
    can: { manage: true, comment: true, connect: true },
    ...timestamps,
    ...fields,
  }),
});

describe("formatBlockToApi", () => {
  it("formats the shared fields, with dates in UTC", () => {
    const block = createBlock({ type: "Text", content: markdown });

    // Exact match: also proves `can`, `metadata` and friends stay private.
    expect(formatBlockToApi(block, site)).toEqual({
      id: "42",
      type: "Text",
      title: "A block",
      description: markdown,
      content: markdown,
      created_at: "2026-01-02T05:30:00.000Z",
      updated_at: "2026-01-03T00:00:00.000Z",
      user: {
        name: "Someone",
        slug: "someone",
        arena_url: "https://www.are.na/someone",
      },
      source: null,
      api_url: "https://example.com/api/v1/blocks/42.json",
      html_url: "https://example.com/block/42",
      arena_url: "https://www.are.na/block/42",
    });
  });

  it.each([
    ["Attachment", { attachment, image }, "attachment"],
    ["Embed", { embed, image }, "embed"],
    ["Image", { image }, "image"],
    ["Link", { image, content: null }, "content"],
  ])("formats %s blocks", (type, fields, expectedKey) => {
    const result = formatBlockToApi(createBlock({ type, ...fields }), site);

    expect(result).toHaveProperty(expectedKey);
    expect(result).toMatchObject({
      type,
      image: { url: image.src, alt_text: "A cat" },
    });
  });

  it("allows an attachment without a thumbnail", () => {
    const block = createBlock({ type: "Attachment", attachment, image });
    const data = { ...block.data, image: null } as unknown as Block["data"];

    expect(formatBlockToApi({ ...block, data }, site)).toMatchObject({
      attachment: { url: attachment.url },
      image: null,
    });
  });

  it("formats connected channels, which have no user", () => {
    const block: Block = { id: "9", data: blockSchema.parse(channelData) };
    const result = formatBlockToApi(block, site);

    expect(result).toMatchObject({
      type: "Channel",
      slug: "cats",
      arena_url: "https://www.are.na/channel/cats",
    });
    expect(result).not.toHaveProperty("user");
  });
});

describe("formatChannelToApi", () => {
  it("formats a channel", () => {
    const channel: Channel = {
      id: "9",
      data: channelSchema.parse(channelData),
    };

    expect(formatChannelToApi({ channel, path: "/" }, site)).toEqual({
      id: "9",
      slug: "cats",
      title: "Cats",
      description: null,
      created_at: "2026-01-02T05:30:00.000Z",
      updated_at: "2026-01-03T00:00:00.000Z",
      api_url: "https://example.com/api/v1/channels/9.json",
      html_url: "https://example.com/",
      arena_url: "https://www.are.na/channel/cats",
    });
  });
});
