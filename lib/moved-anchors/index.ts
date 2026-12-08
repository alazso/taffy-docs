import config from './config.json';
import gui from './gui.json';
import hooks from './hooks.json';
import platform from './platform.json';
import storage from './storage.json';
import upgrading from './upgrading.json';

/** Headings that moved off a page, keyed by that page's URL: old heading id to new path. */
export const movedAnchors: Record<string, Record<string, string>> = {
  '/docs/modules/config': config,
  '/docs/modules/gui': gui,
  '/docs/modules/hooks': hooks,
  '/docs/modules/platform': platform,
  '/docs/modules/storage': storage,
  '/docs/upgrading-from-0-1': upgrading,
};
