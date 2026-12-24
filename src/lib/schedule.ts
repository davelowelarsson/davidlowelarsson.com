import { parse } from 'yaml';
import { postFrontmatterSchema } from './post-schema.ts';
import { liveFromHasPassed } from './posts.ts';
import { frontmatterBlock } from './scheduled-slugs.ts';

export interface ScheduleEntry {
  slug: string;
  title: string;
  category: string;
  /** When it goes live: `liveFrom` (time included), or the `pubDate` day without one. */
  date: string;
  live: boolean;
}

/** A Post's place in the schedule, or undefined for a Draft. */
export function scheduleEntry(
  slug: string,
  source: string,
  now: Date = new Date(),
): ScheduleEntry | undefined {
  const post = postFrontmatterSchema.parse(parse(frontmatterBlock(source)));
  if (post.draft) return undefined;
  return {
    slug,
    title: post.title,
    category: post.category,
    date: post.liveFrom ?? post.pubDate.toISOString().slice(0, 10),
    live: liveFromHasPassed(post.liveFrom, now),
  };
}
