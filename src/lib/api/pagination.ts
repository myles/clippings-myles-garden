import { API_PAGE_SIZE } from "./consts";

type PaginateOptions = {
  page: number;
  site: URL;
  getPath: (options: { page: number }) => string;
};

/** Cuts one page out of `items`, in the envelope list endpoints return. */
export const paginate = <T>(
  items: T[],
  { page, site, getPath }: PaginateOptions,
) => {
  const start = (page - 1) * API_PAGE_SIZE;
  const getUrl = (target: number) =>
    new URL(getPath({ page: target }), site).href;

  return {
    previous: page > 1 ? getUrl(page - 1) : undefined,
    next: page < countPages(items.length) ? getUrl(page + 1) : undefined,
    count: items.length,
    result: items.slice(start, start + API_PAGE_SIZE),
  };
};

/** `getStaticPaths` entries for a `[page]` route; page 1 always exists. */
export const createPagePaths = (itemCount: number) =>
  Array.from({ length: countPages(itemCount) }, (_, index) => ({
    params: { page: String(index + 1) },
  }));

export const uniqueById = <T>(items: T[], getId: (item: T) => string): T[] => {
  const seen = new Set<string>();

  return items.filter((item) => {
    const id = getId(item);
    if (seen.has(id)) {
      return false;
    }

    seen.add(id);
    return true;
  });
};

const countPages = (itemCount: number) =>
  Math.max(1, Math.ceil(itemCount / API_PAGE_SIZE));
