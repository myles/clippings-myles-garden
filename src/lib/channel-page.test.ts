// Lives outside `src/pages`, where Astro would serve it as a route.
import { experimental_AstroContainer } from "astro/container";
import { expect, it, vi } from "vitest";

import ChannelPage from "@/pages/channel/[channelId]/[...page].astro";

import { channelSchema } from "./schemas";

vi.mock("@/config", () => ({
  default: { SITE_URL: "https://example.com", ARENA_OTHER_CHANNEL_IDS: [] },
}));
vi.mock("astro:content", () => ({
  getLiveCollection: vi.fn(),
  getLiveEntry: vi.fn(),
}));

const channel = {
  id: "4360873",
  data: channelSchema.parse({
    type: "Channel",
    slug: "cats",
    title: "Cats",
    description: null,
    state: "available",
    visibility: "public",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  }),
};

const page = {
  data: [],
  start: 0,
  end: 0,
  total: 0,
  currentPage: 1,
  size: 12,
  lastPage: 1,
  url: { current: "/channel/cats" },
};

it("links to the feeds under the ID the channel is routed by", async () => {
  const container = await experimental_AstroContainer.create({
    astroConfig: { site: "https://example.com" },
  });

  const html = await container.renderToString(ChannelPage, {
    params: { channelId: "cats" },
    props: { channel, mainChannel: channel, page },
  });

  expect(html).toContain("/channel/cats/feed.json");
  expect(html).toContain("/channel/cats/feed.xml");
  expect(html).not.toContain("/channel/4360873/");
});
