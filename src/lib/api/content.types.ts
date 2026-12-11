import type { Channel } from "../schemas";

export type PublishedChannel = {
  channel: Channel;
  // Where the channel lives on this site, e.g. `/` or `/channel/<id>`.
  path: string;
};
