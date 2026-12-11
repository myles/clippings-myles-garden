import { describe, expect, it } from "vitest";

import { API_PAGE_SIZE } from "./consts";
import { createPagePaths, paginate, uniqueById } from "./pagination";
import urls from "./urls";

const site = new URL("https://example.com");
const items = Array.from({ length: API_PAGE_SIZE * 2 + 1 }, (_, i) => i);

const getPage = (page: number, source = items) =>
  paginate(source, { page, site, getPath: urls.blocks.list });

describe("paginate", () => {
  it("links only forwards from the first page", () => {
    expect(getPage(1)).toEqual({
      previous: undefined,
      next: "https://example.com/api/v1/blocks/pages/2.json",
      count: items.length,
      result: items.slice(0, API_PAGE_SIZE),
    });
  });

  it("links both ways from a middle page", () => {
    const { previous, next } = getPage(2);

    expect(previous).toBe("https://example.com/api/v1/blocks/pages/1.json");
    expect(next).toBe("https://example.com/api/v1/blocks/pages/3.json");
  });

  it("puts the remainder on the last page", () => {
    const { next, result } = getPage(3);

    expect(next).toBeUndefined();
    expect(result).toEqual([items.length - 1]);
  });

  it("has no next page when the items fit exactly", () => {
    expect(getPage(1, items.slice(0, API_PAGE_SIZE)).next).toBeUndefined();
  });
});

describe("createPagePaths", () => {
  it.each([
    [0, 1],
    [API_PAGE_SIZE, 1],
    [API_PAGE_SIZE + 1, 2],
  ])("turns %i items into %i pages", (itemCount, pageCount) => {
    const paths = createPagePaths(itemCount);

    expect(paths).toHaveLength(pageCount);
    expect(paths[0]).toEqual({ params: { page: "1" } });
  });
});

describe("uniqueById", () => {
  it("keeps the first item for each id", () => {
    const first = { id: "1", name: "first" };
    const other = { id: "2", name: "other" };
    const repeat = { id: "1", name: "repeat" };

    expect(uniqueById([first, other, repeat], ({ id }) => id)).toEqual([
      first,
      other,
    ]);
  });
});
