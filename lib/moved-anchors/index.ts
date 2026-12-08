import platform from './platform.json';

/** Headings that moved off a page, keyed by that page's URL: old heading id to new path. */
export const movedAnchors: Record<string, Record<string, string>> = {
  '/docs/modules/platform': platform,
};
