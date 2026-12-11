import { z } from "astro/zod";

import { markdownContentSchema } from "@/lib/schemas/base-schema";

import { apiDateTimeSchema } from "../schemas";

export const apiChannelSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: markdownContentSchema.nullable(),
  created_at: apiDateTimeSchema,
  updated_at: apiDateTimeSchema,
  api_url: z.url(),
  html_url: z.url(),
  arena_url: z.url(),
});

export type ApiChannel = z.infer<typeof apiChannelSchema>;
