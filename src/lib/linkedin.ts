/**
 * Helpers for LinkedIn post embeds. Pure functions: safe on server and client.
 *
 * Admins may paste a post link, an "Embed this post" iframe snippet, or an
 * embed URL. Only the post type and numeric ID are extracted, and the embed
 * URL is rebuilt on linkedin.com, so arbitrary URLs can never become an iframe
 * source.
 */

export interface ParsedLinkedInPost {
  /** e.g. "urn:li:share:7531952862495617024" */
  urn: string;
  /** iframe-safe URL: https://www.linkedin.com/embed/feed/update/<urn> */
  embedUrl: string;
  /** public link to the post: https://www.linkedin.com/feed/update/<urn> */
  postUrl: string;
}

const URN_RE = /urn:li:(share|ugcPost|activity):(\d{10,25})/i;
// Post links look like .../posts/name_title-activity-7531952862495617024-AbCd
const SLUG_RE = /(?:^|[-/_])(share|ugcPost|activity)-(\d{10,25})(?!\d)/i;

const CANONICAL_TYPES: Record<string, string> = {
  share: "share",
  ugcpost: "ugcPost",
  activity: "activity",
};

export const LINKEDIN_EMBED_URL_PATTERN =
  /^https:\/\/www\.linkedin\.com\/embed\/feed\/update\/urn:li:(share|ugcPost|activity):\d{10,25}$/;

export function parseLinkedInPost(input: unknown): ParsedLinkedInPost | null {
  if (typeof input !== "string") return null;
  const text = input.trim().slice(0, 4000);
  if (!text) return null;

  let match = URN_RE.exec(text);
  if (!match && /linkedin\.com/i.test(text)) {
    match = SLUG_RE.exec(text);
  }
  if (!match) return null;

  const type = CANONICAL_TYPES[match[1].toLowerCase()];
  if (!type) return null;

  const urn = `urn:li:${type}:${match[2]}`;
  return {
    urn,
    embedUrl: `https://www.linkedin.com/embed/feed/update/${urn}`,
    postUrl: `https://www.linkedin.com/feed/update/${urn}`,
  };
}
