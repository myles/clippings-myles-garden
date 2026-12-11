import { z } from "astro/zod";

/**
 * Dates cross the API boundary as ISO 8601 strings carrying an offset, so a
 * client can tell "midnight in Toronto" apart from "midnight UTC".
 */
export const apiDateTimeSchema = z.iso.datetime({ offset: true });

/**
 * Wraps a result schema in the pagination envelope every list endpoint returns.
 */
export const paginatedSchema = <T extends z.ZodType>(resultSchema: T) =>
  z.object({
    previous: z.url().optional(),
    next: z.url().optional(),
    count: z.number().int().nonnegative(),
    result: z.array(resultSchema),
  });
