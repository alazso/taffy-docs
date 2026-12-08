import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { SiteTitle } from '@/components/brand';
import { DiscordIcon } from '@/components/nav-button';
import { discordUrl, libraryRepo } from './shared';

/** The primary navigation, as text links. */
export const primaryLinks: LinkItemType[] = [
  { text: 'Docs', url: '/docs', active: 'nested-url' },
  { text: 'Modules', url: '/docs#modules', active: 'none' },
  { text: 'Versions', url: '/docs/versioning', active: 'url' },
];

/** The icon actions. A layout adds the GitHub action after these, from `githubUrl`. */
export const actionLinks: LinkItemType[] = [
  {
    type: 'icon',
    url: discordUrl,
    label: 'Discord',
    text: 'Discord',
    icon: <DiscordIcon />,
    external: true,
  },
];

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <SiteTitle />,
      transparentMode: 'top',
    },
    links: [...primaryLinks, ...actionLinks],
    githubUrl: libraryRepo,
  };
}
