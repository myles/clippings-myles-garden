import { z } from "astro/zod";

import { markdownContentSchema } from "@/lib/schemas/base-schema";

import { apiDateTimeSchema } from "../schemas";

const apiUserSchema = z.object({
  name: z.string(),
  slug: z.string(),
  arena_url: z.url(),
});

const apiSourceSchema = z.object({
  url: z.url(),
  title: z.string().nullable(),
});

const apiImageSchema = z.object({
  url: z.url(),
  alt_text: z.string().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  content_type: z.string(),
  filename: z.string(),
  file_size: z.number().nullable(),
});

const apiAttachmentSchema = z.object({
  url: z.url(),
  filename: z.string().nullable(),
  content_type: z.string().nullable(),
  file_size: z.number().nullable(),
});

const apiEmbedSchema = z.object({
  url: z.url().nullable(),
  type: z.string().nullable(),
  title: z.string().nullable(),
  author_name: z.string().nullable(),
  author_url: z.url().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  html: z.string().nullable(),
  thumbnail_url: z.url().nullable(),
});

const baseApiBlockSchema = z.object({
  id: z.string(),
  title: z.string().nullable(),
  description: markdownContentSchema.nullable(),
  created_at: apiDateTimeSchema,
  updated_at: apiDateTimeSchema,
  api_url: z.url(),
  html_url: z.url(),
  arena_url: z.url(),
});

// Are.na reports no user or source for a channel connected as a block.
const ownedApiBlockSchema = baseApiBlockSchema.extend({
  user: apiUserSchema,
  source: apiSourceSchema.nullable(),
});

export const apiBlockSchema = z.discriminatedUnion("type", [
  ownedApiBlockSchema.extend({
    type: z.literal("Attachment"),
    attachment: apiAttachmentSchema,
    // Null until Are.na renders a thumbnail, e.g. for videos.
    image: apiImageSchema.nullable(),
  }),
  baseApiBlockSchema.extend({
    type: z.literal("Channel"),
    slug: z.string(),
  }),
  ownedApiBlockSchema.extend({
    type: z.literal("Embed"),
    embed: apiEmbedSchema,
    image: apiImageSchema,
  }),
  ownedApiBlockSchema.extend({
    type: z.literal("Image"),
    image: apiImageSchema,
  }),
  ownedApiBlockSchema.extend({
    type: z.literal("Link"),
    image: apiImageSchema,
    content: markdownContentSchema.nullable(),
  }),
  ownedApiBlockSchema.extend({
    type: z.literal("Text"),
    content: markdownContentSchema,
  }),
]);

export type ApiBlock = z.infer<typeof apiBlockSchema>;
